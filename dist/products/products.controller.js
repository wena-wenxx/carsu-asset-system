"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductsController = void 0;
const common_1 = require("@nestjs/common");
const products_service_1 = require("./products.service");
let ProductsController = class ProductsController {
    constructor(productsService) {
        this.productsService = productsService;
        this.activities = [];
    }
    isLoggedIn(req) {
        const user = req.user;
        return !!(user && user.id && user.email);
    }
    root(res, req) {
        if (this.isLoggedIn(req)) {
            return res.redirect('/dashboard');
        }
        return res.redirect('/auth/login');
    }
    async dashboard(res, req) {
        if (!this.isLoggedIn(req)) {
            return res.redirect('/auth/login');
        }
        const user = req.user;
        const products = await this.productsService.findAll();
        this.addActivity(user.id, user.name, 'LOGIN', `${user.name} logged in`);
        const assetStats = this.calculateAssetStats(products);
        const otherAssets = assetStats.totalAssets - (assetStats.computers +
            assetStats.projectors +
            assetStats.printers +
            assetStats.labEquipment +
            assetStats.furniture);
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
    calculateAssetStats(products) {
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
    addActivity(userId, userName, action, description) {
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
    getActionIcon(action) {
        const icons = {
            'LOGIN': 'bi-box-arrow-in-right',
            'ASSET_ADDED': 'bi-plus-circle',
            'ASSET_UPDATED': 'bi-pencil',
            'ASSET_DELETED': 'bi-trash',
        };
        return icons[action] || 'bi-info-circle';
    }
    getActionColor(action) {
        const colors = {
            'LOGIN': 'text-success',
            'ASSET_ADDED': 'text-primary',
            'ASSET_UPDATED': 'text-warning',
            'ASSET_DELETED': 'text-danger',
        };
        return colors[action] || 'text-secondary';
    }
    getRecentActivities() {
        return this.activities
            .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
            .slice(0, 10);
    }
    async viewAssets(res, req) {
        if (!this.isLoggedIn(req)) {
            return res.redirect('/auth/login');
        }
        try {
            const user = req.user;
            const products = await this.productsService.findAll();
            return res.render('assets', {
                user: user,
                products: products,
                title: 'Manage Assets - CARSU Inventory'
            });
        }
        catch (error) {
            console.error('Assets page error:', error);
            return res.redirect('/dashboard?error=Failed to load assets');
        }
    }
    async viewCategories(res, req) {
        if (!this.isLoggedIn(req)) {
            return res.redirect('/auth/login');
        }
        try {
            const user = req.user;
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
        }
        catch (error) {
            console.error('Categories page error:', error);
            return res.render('categories', {
                user: req.user,
                categories: {},
                title: 'Asset Categories - CARSU Inventory'
            });
        }
    }
    newProduct(res, req) {
        if (!this.isLoggedIn(req)) {
            return res.redirect('/auth/login');
        }
        return res.render('product-form', {
            product: null,
            action: '/products/create',
            user: req.user,
            title: 'Add New Asset - CARSU Inventory'
        });
    }
    async createProduct(body, req, res) {
        if (!this.isLoggedIn(req)) {
            return res.redirect('/auth/login');
        }
        try {
            const user = req.user;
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
        }
        catch (error) {
            console.error('Create error:', error);
            res.redirect('/products/new?error=Failed to create asset');
        }
    }
    async editProduct(id, res, req) {
        if (!this.isLoggedIn(req)) {
            return res.redirect('/auth/login');
        }
        try {
            const product = await this.productsService.findOne(parseInt(id));
            return res.render('product-form', {
                product: product,
                action: `/products/${id}/update`,
                user: req.user,
                title: 'Edit Asset - CARSU Inventory'
            });
        }
        catch (error) {
            res.redirect('/assets?error=Asset not found');
        }
    }
    async updateProduct(id, body, req, res) {
        if (!this.isLoggedIn(req)) {
            return res.redirect('/auth/login');
        }
        try {
            const user = req.user;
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
        }
        catch (error) {
            res.redirect('/assets?error=Failed to update asset');
        }
    }
    async deleteProduct(id, req, res) {
        if (!this.isLoggedIn(req)) {
            return res.redirect('/auth/login');
        }
        try {
            const user = req.user;
            const product = await this.productsService.findOne(parseInt(id));
            if (product) {
                await this.productsService.remove(parseInt(id));
                this.addActivity(user.id, user.name, 'ASSET_DELETED', `${user.name} deleted: ${product.name}`);
            }
            res.redirect('/assets');
        }
        catch (error) {
            res.redirect('/assets?error=Failed to delete asset');
        }
    }
};
exports.ProductsController = ProductsController;
__decorate([
    (0, common_1.Get)('/'),
    __param(0, (0, common_1.Res)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], ProductsController.prototype, "root", null);
__decorate([
    (0, common_1.Get)('/dashboard'),
    __param(0, (0, common_1.Res)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ProductsController.prototype, "dashboard", null);
__decorate([
    (0, common_1.Get)('/assets'),
    __param(0, (0, common_1.Res)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ProductsController.prototype, "viewAssets", null);
__decorate([
    (0, common_1.Get)('/categories'),
    __param(0, (0, common_1.Res)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ProductsController.prototype, "viewCategories", null);
__decorate([
    (0, common_1.Get)('/products/new'),
    __param(0, (0, common_1.Res)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], ProductsController.prototype, "newProduct", null);
__decorate([
    (0, common_1.Post)('/products/create'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __param(2, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, Object]),
    __metadata("design:returntype", Promise)
], ProductsController.prototype, "createProduct", null);
__decorate([
    (0, common_1.Get)('/products/:id/edit'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Res)()),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], ProductsController.prototype, "editProduct", null);
__decorate([
    (0, common_1.Post)('/products/:id/update'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Req)()),
    __param(3, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object, Object]),
    __metadata("design:returntype", Promise)
], ProductsController.prototype, "updateProduct", null);
__decorate([
    (0, common_1.Post)('/products/:id/delete'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Req)()),
    __param(2, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], ProductsController.prototype, "deleteProduct", null);
exports.ProductsController = ProductsController = __decorate([
    (0, common_1.Controller)(),
    __metadata("design:paramtypes", [products_service_1.ProductsService])
], ProductsController);
//# sourceMappingURL=products.controller.js.map