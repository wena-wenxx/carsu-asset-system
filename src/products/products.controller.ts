import { Controller, Get, Post, Body, Param, Res, Req, Query } from '@nestjs/common';
import { ProductsService } from './products.service';
import { Response, Request } from 'express';

@Controller()
export class ProductsController {
  constructor(private productsService: ProductsService) { }

  private isLoggedIn(req: Request): boolean {
    const user = (req as any).user;
    return !!(user && user.id && user.email);
  }

  private activities: any[] = [];

  @Get('/')
  root(@Res() res: Response, @Req() req: Request) {
    if (this.isLoggedIn(req)) {
      return res.redirect('/dashboard');
    }
    return res.redirect('/auth/login');
  }

  @Get('/dashboard')
  async dashboard(@Res() res: Response, @Req() req: Request) {
    if (!this.isLoggedIn(req)) {
      return res.redirect('/auth/login');
    }

    const user = (req as any).user;

    const products = await this.productsService.findAll();

    this.addActivity(user.id, user.name, 'LOGIN', `${user.name} logged in`);

    const assetStats = this.calculateAssetStats(products);

    const otherAssets = assetStats.totalAssets - (
      assetStats.computers +
      assetStats.projectors +
      assetStats.printers +
      assetStats.labEquipment +
      assetStats.furniture
    );

    const recentActivities = this.getRecentActivities();

    return res.render('dashboard', {
      user: user,
      products: products,
      assetStats: assetStats,
      recentActivity: recentActivities,
      otherAssets: otherAssets,
      title: 'CARSU Asset Inventory'
    });
  }

  private calculateAssetStats(products: any[]): any {
    const totalAssets = products.length;
    const computers = products.filter(p => p.category === 'computers').length;
    const projectors = products.filter(p => p.category === 'projectors').length;
    const printers = products.filter(p => p.category === 'printers').length;
    const labEquipment = products.filter(p => p.category === 'lab-equipment').length;
    const furniture = products.filter(p => p.category === 'furniture').length;

    return {
      totalAssets,
      computers,
      projectors,
      printers,
      labEquipment,
      furniture
    };
  }

  private addActivity(userId: number, userName: string, action: string, description: string) {
    this.activities.push({
      userId,
      userName,
      action,
      description,
      timestamp: new Date(),
      icon: this.getActionIcon(action),
      color: this.getActionColor(action)
    });
  }

  private getActionIcon(action: string): string {
    const icons = {
      'LOGIN': 'bi-box-arrow-in-right',
      'ASSET_ADDED': 'bi-plus-circle',
      'ASSET_UPDATED': 'bi-pencil',
      'ASSET_DELETED': 'bi-trash',
    };
    return icons[action] || 'bi-info-circle';
  }

  private getActionColor(action: string): string {
    const colors = {
      'LOGIN': 'text-success',
      'ASSET_ADDED': 'text-primary',
      'ASSET_UPDATED': 'text-warning',
      'ASSET_DELETED': 'text-danger',
    };
    return colors[action] || 'text-secondary';
  }

  private getRecentActivities() {
    return this.activities
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 10);
  }

  @Get('/assets')
  async viewAssets(@Res() res: Response, @Req() req: Request) {
    if (!this.isLoggedIn(req)) {
      return res.redirect('/auth/login');
    }

    try {
      const user = (req as any).user;
      const products = await this.productsService.findAll();

      return res.render('assets', {
        user: user,
        products: products,
        title: 'Manage Assets - CARSU Inventory'
      });
    } catch (error) {
      console.error('Assets page error:', error);
      return res.redirect('/dashboard?error=Failed to load assets');
    }
  }

  @Get('/categories')
  async viewCategories(@Res() res: Response, @Req() req: Request) {
    if (!this.isLoggedIn(req)) {
      return res.redirect('/auth/login');
    }

    try {
      const user = (req as any).user;
      const products = await this.productsService.findAll();
      const categories = await this.productsService.getCategories();

      const categorizedProducts = {};
      categories.forEach(category => {
        categorizedProducts[category] = products.filter(p => p.category === category);
      });

      return res.render('categories', {
        user: user,
        categories: categorizedProducts,
        title: 'Asset Categories - CARSU Inventory'
      });
    } catch (error) {
      console.error('Categories page error:', error);
      return res.render('categories', {
        user: (req as any).user,
        categories: {},
        title: 'Asset Categories - CARSU Inventory'
      });
    }
  }

  @Get('/products/new')
  newProduct(@Res() res: Response, @Req() req: Request) {
    if (!this.isLoggedIn(req)) {
      return res.redirect('/auth/login');
    }

    return res.render('product-form', {
      product: null,
      action: '/products/create',
      user: (req as any).user,
      title: 'Add New Asset - CARSU Inventory'
    });
  }

  @Post('/products/create')
  async createProduct(@Body() body: any, @Req() req: Request, @Res() res: Response) {
    if (!this.isLoggedIn(req)) {
      return res.redirect('/auth/login');
    }

    try {
      const user = (req as any).user;

      if (!body.name || !body.category) {
        return res.redirect('/products/new?error=Name and category are required');
      }

      await this.productsService.create({
        name: body.name,
        description: body.description || '',
        quantity: parseInt(body.quantity) || 1,
        price: parseFloat(body.price) || 0,
        category: body.category,
        department: body.department || 'General'
      });

      this.addActivity(user.id, user.name, 'ASSET_ADDED', `${user.name} added: ${body.name}`);
      res.redirect('/assets');
    } catch (error) {
      console.error('Create error:', error);
      res.redirect('/products/new?error=Failed to create asset');
    }
  }

  @Get('/products/:id/edit')
  async editProduct(@Param('id') id: string, @Res() res: Response, @Req() req: Request) {
    if (!this.isLoggedIn(req)) {
      return res.redirect('/auth/login');
    }

    try {
      const product = await this.productsService.findOne(parseInt(id));
      return res.render('product-form', {
        product: product,
        action: `/products/${id}/update`,
        user: (req as any).user,
        title: 'Edit Asset - CARSU Inventory'
      });
    } catch (error) {
      res.redirect('/assets?error=Asset not found');
    }
  }

  @Post('/products/:id/update')
  async updateProduct(@Param('id') id: string, @Body() body: any, @Req() req: Request, @Res() res: Response) {
    if (!this.isLoggedIn(req)) {
      return res.redirect('/auth/login');
    }

    try {
      const user = (req as any).user;
      await this.productsService.update(parseInt(id), {
        name: body.name,
        description: body.description || '',
        quantity: parseInt(body.quantity) || 1,
        price: parseFloat(body.price) || 0,
        category: body.category,
        department: body.department || 'General'
      });

      this.addActivity(user.id, user.name, 'ASSET_UPDATED', `${user.name} updated: ${body.name}`);
      res.redirect('/assets');
    } catch (error) {
      res.redirect('/assets?error=Failed to update asset');
    }
  }

  @Post('/products/:id/delete')
  async deleteProduct(@Param('id') id: string, @Req() req: Request, @Res() res: Response) {
    if (!this.isLoggedIn(req)) {
      return res.redirect('/auth/login');
    }

    try {
      const user = (req as any).user;
      const product = await this.productsService.findOne(parseInt(id));

      if (product) {
        await this.productsService.remove(parseInt(id));
        this.addActivity(user.id, user.name, 'ASSET_DELETED', `${user.name} deleted: ${product.name}`);
      }

      res.redirect('/assets');
    } catch (error) {
      res.redirect('/assets?error=Failed to delete asset');
    }
  }
}