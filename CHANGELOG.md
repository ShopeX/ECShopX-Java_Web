# Changelog

All notable changes to this project will be documented in this file. See [standard-version](https://github.com/conventional-changelog/standard-version) for commit guidelines.

## [5.12.0](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/compare/v5.11.0...v5.12.0) (2026-12-25)

## [5.11.0](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/compare/v5.10.1...v5.11.0) (2026-12-18)

### [5.10.1](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/compare/v5.10.0...v5.10.1) (2026-12-11)

## [5.10.0](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/compare/v5.9.0...v5.10.0) (2026-12-11)

## [5.9.0](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/compare/v5.8.0...v5.9.0) (2026-12-04)

## [5.8.0](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/compare/v5.7.2...v5.8.0) (2026-11-27)

### [5.7.2](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/compare/v5.7.1...v5.7.2) (2026-11-27)

### [5.7.1](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/compare/v5.7.0...v5.7.1) (2026-11-23)

## [5.7.0](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/compare/v5.6.0...v5.7.0) (2026-11-20)


### Features

* **Account:** add AftersalesModal component for after-sales application (ECX-8174) ([b8d0e7b](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/b8d0e7b73ee3dc8a327a4036fb3c2c7e7e6c0d20))
* **account:** consolidate points system into dashboard and remove separate points page (ECX-8100) ([920506a](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/920506a60d4e660ff473e19941ec36501d8567d0))
* **account:** implement and polish member points system (ECX-8100) ([f33f18f](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/f33f18f55d99024b3f3a844286988f06f40eec27))
* **account:** implement responsive My Orders page with status filtering and actions (ECX-8101) ([7011b92](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/7011b920dda6d79ff2d6543b8d12e226f0ff1d4f))
* add decoration admin origins configuration to .env and Dockerfile ([34fa1b0](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/34fa1b0391953b6a04c85b5b4123491a079f8409))
* **API:** update order api parameter mappings to use mapped status numerical integers over strings as per new backend specs ([f23d58c](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/f23d58cd85046d09c9802facced090769c179c8e))
* **BCShopHeader:** add H5 mobile layout based on Figma design ([e2bc079](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/e2bc079b20b9a9960c09fdf34c948b6bd08dd040))
* **BCShopHeader:** add types and test scaffold ([0cc78cc](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/0cc78ccff70ce8cfd46e8db20bcb84babfbe5c6c))
* **BCShopHeader:** create PC store header component with search and follow toggle ([d52687f](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/d52687ffc132647b25c42250652de6efcc4d9a54))
* **BCShopHeader:** extend useHomeData with optional keywords param ([6e79963](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/6e799631bce10dfb1aaf37ca6b04c2d135508852))
* **BCShopHeader:** integrate into shop homepage with keyword search support ([215993c](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/215993cc444ba87db5bd9c8aefd5521588562118))
* **BCShopHeader:** show on collections and product detail pages when shopid query param is present ([dd9d87c](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/dd9d87ca0db43177fec75d8cf6fa8f5fba5a420b))
* **checkout:** 结算页 H5 响应式适配 + i18n 国际化 ([7230f49](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/7230f498e3bc2c4a2ec5420a5f0ccf3f071c9745))
* **decoration:** add hover controls for admin synced chrome and deduplicate block overlays ([2f4c7d8](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/2f4c7d8284291317e31b2e32ddb87ea92f4308c4))
* **decoration:** enhance ImageHotspot and ProductTabShelf components with batch item loading and improved image handling ([e4834eb](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/e4834eb7c2587d19013b81fde2677ae7d8dfcd73))
* **decoration:** integrate custom page rendering ([52f04fa](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/52f04fa916d17746d5522f8d7727574eb8a9e4c0))
* **docker:** add Dockerfile for Atlas application setup with Node.js environment ([f735b00](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/f735b008bc2328740eb937000c1ca21e12daa5cb))
* enhance decoration preview interactions ([4dc2095](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/4dc209518f6ffa84864609e4582c907da1addf4a))
* enhance decoration section rendering ([7d1fd1c](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/7d1fd1c121bb56c17fa1a96e3339675324df5871))
* **i18n:** BCProductFilter 组件国际化 ([520ef98](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/520ef98fc10fba5b277dc8bc46352e3863858679))
* optimize web auth and decoration experience ([47249ea](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/47249eac8e7f8bb3d72119bbc407c8e7811e16db))
* **product:** 商品详情页 i18n 国际化 ([ca95e6a](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/ca95e6afd2e17d090fa2ba347f9ee9602f1424b3))
* **scope:** bbc ([c0cf117](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/c0cf1172fcfbe00085d7ba5500ac3a401378fc13))
* **scope:** bbc ([ac7c17f](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/ac7c17fe19a310c3d67584e11454399c95795336))
* **scope:** dockerfile ([bbcdc20](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/bbcdc20980c00145bfd77f04d9dc867be8f3d85d))
* **scope:** enhance decoration preview functionality and add new components ([d478f99](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/d478f991decbdadf07200f26a6fa631b24a8eccb))
* **scope:** update dockerfile ([b0a4f2d](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/b0a4f2da76c25af684fd126bab624095e6680f40))
* **scope:** web build ([da77a9b](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/da77a9bb45cba525092bb84781541d215f94a595))
* **search:** 添加全局商品搜索功能 & 优化 H5 筛选组件 ([08462a0](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/08462a07a8198b4bded985bbf4a7b516572c8555))
* **shop:** add distributor_id to IItemListParams ([abcbbc0](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/abcbbc00fd29baf8cc06055a763712fb8f5deb1f))
* **shop:** create BBC store homepage at /shop/[id] ([8a11e8b](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/8a11e8bd2d7089a43bda268d100be00fda364e76))
* **shop:** extend useHomeData with optional distributorId param ([61a0a0f](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/61a0a0f079c5d266ab887183703eb547764d6899))
* **shop:** forward distributor_id in ItemApiClient.getItemList ([d67b7b2](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/d67b7b202e41661d549af652720f13a995eb7bf7))
* **skills:** add skills structure documentation and symlink setup ([c231c5c](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/c231c5cfb651153fc156245d8a44c10e39710736))
* unify decoration section appearance ([7659d04](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/7659d04bf13a8f0a3d070e472e8451021b0de59f))


### Bug Fixes

* **BCHeaderBar:** localize console log message for grid view ([102ae5e](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/102ae5ec73de7942adf97c86f876b9b5851a1c69))
* **BCHeaderBar:** update console log message for grid view ([d841556](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/d841556d711828033765c7c5671a85b828acd2a4))
* **decoration:** adjust rendering and preview flow ([c03a2c1](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/c03a2c1974ab1df83cad02a0f3a7e4468a00a49a))
* **decoration:** improve target origin determination for preview messages ([a0507d8](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/a0507d8833afe381e505374ab739ee1e0ab36352))
* **decoration:** update footer label translations and deduplicate dashed block overlays ([3ca5c44](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/3ca5c44c650891e715e76ac2519cbaf854fc3a0d))
* **scope:** update sills ([2763a36](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/2763a3652cca2335209cf5852f332c7bd2732777))
* **shop:** fix useAsyncData key collision and route param type handling ([f19d199](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/f19d199c7194d35ccdb1b1938d3daa0d7bf44640))
* **shop:** restore accidentally removed comments in useHomeData ([1d1b6a4](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/1d1b6a4ea651556c689e22c76d4e988126b86fc9))
* **shop:** use existsSync guard instead of bare try/catch for shop page source ([3484a7c](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/3484a7c7aa6d89f0165fd662807cf9feb3694f7a))
* stabilize decoration preview scrolling ([958d1f6](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/958d1f639aaa661571c2edbdb35e18b4494697e2))
* **test:** 使用 getByRole('checkbox') 替代 span 选择器 ([79e7a74](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/79e7a749b3c4048f0c06ed8c1105ca58788d358d))
* **UI:** add missing import for AccountMenu component causing left menu not to render ([d090422](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/d09042219f06455b623e1124004097b1697447d4))

## [5.6.0](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/compare/v5.5.0...v5.6.0) (2026-11-13)
## [5.5.0](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/compare/v5.4.0...v5.5.0) (2026-11-06)

## [5.4.0](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/compare/v5.3.0...v5.4.0) (2026-10-30)

## [5.3.0](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/compare/v5.2.0...v5.3.0) (2026-10-23)

## [5.2.0](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/compare/v5.1.0...v5.2.0) (2026-10-16)

## [5.1.0](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/compare/v5.0.0...v5.1.0) (2026-09-24)

## 5.0.0 (2026-09-16)


### Features

* **Account:** add AftersalesModal component for after-sales application (ECX-8174) ([b8d0e7b](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/b8d0e7b73ee3dc8a327a4036fb3c2c7e7e6c0d20))
* **account:** consolidate points system into dashboard and remove separate points page (ECX-8100) ([920506a](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/920506a60d4e660ff473e19941ec36501d8567d0))
* **account:** implement and polish member points system (ECX-8100) ([f33f18f](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/f33f18f55d99024b3f3a844286988f06f40eec27))
* **account:** implement responsive My Orders page with status filtering and actions (ECX-8101) ([7011b92](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/7011b920dda6d79ff2d6543b8d12e226f0ff1d4f))
* add decoration admin origins configuration to .env and Dockerfile ([34fa1b0](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/34fa1b0391953b6a04c85b5b4123491a079f8409))
* **API:** update order api parameter mappings to use mapped status numerical integers over strings as per new backend specs ([f23d58c](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/f23d58cd85046d09c9802facced090769c179c8e))
* **BCShopHeader:** add H5 mobile layout based on Figma design ([e2bc079](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/e2bc079b20b9a9960c09fdf34c948b6bd08dd040))
* **BCShopHeader:** add types and test scaffold ([0cc78cc](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/0cc78ccff70ce8cfd46e8db20bcb84babfbe5c6c))
* **BCShopHeader:** create PC store header component with search and follow toggle ([d52687f](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/d52687ffc132647b25c42250652de6efcc4d9a54))
* **BCShopHeader:** extend useHomeData with optional keywords param ([6e79963](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/6e799631bce10dfb1aaf37ca6b04c2d135508852))
* **BCShopHeader:** integrate into shop homepage with keyword search support ([215993c](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/215993cc444ba87db5bd9c8aefd5521588562118))
* **BCShopHeader:** show on collections and product detail pages when shopid query param is present ([dd9d87c](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/dd9d87ca0db43177fec75d8cf6fa8f5fba5a420b))
* **cart:** 购物车 ([0f22cca](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/0f22ccad7d36c8d5afde6e9476934ae2a1907e8d))
* **cart:** add cart ([77c6227](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/77c6227a2404d7aa3c844e8768ae6376d65b07a8))
* **cart:** done cart ([f765a13](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/f765a1381f8dd2358d3b67828d97f3b8ca44ec1a))
* **checkout:** 结算页 H5 响应式适配 + i18n 国际化 ([7230f49](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/7230f498e3bc2c4a2ec5420a5f0ccf3f071c9745))
* **collection:** 商品列表页 ([b02a75f](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/b02a75f39e7b58b43da3429acf43fdf4932df402))
* **decoration:** add hover controls for admin synced chrome and deduplicate block overlays ([2f4c7d8](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/2f4c7d8284291317e31b2e32ddb87ea92f4308c4))
* **decoration:** enhance ImageHotspot and ProductTabShelf components with batch item loading and improved image handling ([e4834eb](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/e4834eb7c2587d19013b81fde2677ae7d8dfcd73))
* **decoration:** integrate custom page rendering ([52f04fa](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/52f04fa916d17746d5522f8d7727574eb8a9e4c0))
* **docker:** add Dockerfile for Atlas application setup with Node.js environment ([f735b00](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/f735b008bc2328740eb937000c1ca21e12daa5cb))
* enhance decoration preview interactions ([4dc2095](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/4dc209518f6ffa84864609e4582c907da1addf4a))
* enhance decoration section rendering ([7d1fd1c](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/7d1fd1c121bb56c17fa1a96e3339675324df5871))
* **i18n:** BCProductFilter 组件国际化 ([520ef98](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/520ef98fc10fba5b277dc8bc46352e3863858679))
* optimize web auth and decoration experience ([47249ea](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/47249eac8e7f8bb3d72119bbc407c8e7811e16db))
* **product:** 商品详情页 i18n 国际化 ([ca95e6a](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/ca95e6afd2e17d090fa2ba347f9ee9602f1424b3))
* **scope:** bbc ([c0cf117](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/c0cf1172fcfbe00085d7ba5500ac3a401378fc13))
* **scope:** bbc ([ac7c17f](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/ac7c17fe19a310c3d67584e11454399c95795336))
* **scope:** dockerfile ([bbcdc20](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/bbcdc20980c00145bfd77f04d9dc867be8f3d85d))
* **scope:** enhance decoration preview functionality and add new components ([d478f99](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/d478f991decbdadf07200f26a6fa631b24a8eccb))
* **scope:** update dockerfile ([b0a4f2d](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/b0a4f2da76c25af684fd126bab624095e6680f40))
* **scope:** update ui ([7c80631](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/7c806315fd7a1d8fd0629140a7e824793c72b78f))
* **scope:** web build ([da77a9b](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/da77a9bb45cba525092bb84781541d215f94a595))
* **search:** 添加全局商品搜索功能 & 优化 H5 筛选组件 ([08462a0](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/08462a07a8198b4bded985bbf4a7b516572c8555))
* **shop:** add distributor_id to IItemListParams ([abcbbc0](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/abcbbc00fd29baf8cc06055a763712fb8f5deb1f))
* **shop:** create BBC store homepage at /shop/[id] ([8a11e8b](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/8a11e8bd2d7089a43bda268d100be00fda364e76))
* **shop:** extend useHomeData with optional distributorId param ([61a0a0f](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/61a0a0f079c5d266ab887183703eb547764d6899))
* **shop:** forward distributor_id in ItemApiClient.getItemList ([d67b7b2](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/d67b7b202e41661d549af652720f13a995eb7bf7))
* **skills:** add skills structure documentation and symlink setup ([c231c5c](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/c231c5cfb651153fc156245d8a44c10e39710736))
* unify decoration section appearance ([7659d04](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/7659d04bf13a8f0a3d070e472e8451021b0de59f))


### Bug Fixes

* 架构优化 ([6aedb77](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/6aedb77d4ba6da95b0a4ca0c50f7b17754a7c231))
* 框架优化，公共组件 ([deaa50e](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/deaa50e871a52accf0742845a6977a19449e34e6))
* 项目架构整理 ([9949af2](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/9949af2d153989bee4eef864f63cadd95423c548))
* **BCHeaderBar:** localize console log message for grid view ([102ae5e](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/102ae5ec73de7942adf97c86f876b9b5851a1c69))
* **BCHeaderBar:** update console log message for grid view ([d841556](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/d841556d711828033765c7c5671a85b828acd2a4))
* **decoration:** adjust rendering and preview flow ([c03a2c1](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/c03a2c1974ab1df83cad02a0f3a7e4468a00a49a))
* **decoration:** improve target origin determination for preview messages ([a0507d8](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/a0507d8833afe381e505374ab739ee1e0ab36352))
* **decoration:** update footer label translations and deduplicate dashed block overlays ([3ca5c44](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/3ca5c44c650891e715e76ac2519cbaf854fc3a0d))
* **scope:** update sills ([2763a36](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/2763a3652cca2335209cf5852f332c7bd2732777))
* **shop:** fix useAsyncData key collision and route param type handling ([f19d199](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/f19d199c7194d35ccdb1b1938d3daa0d7bf44640))
* **shop:** restore accidentally removed comments in useHomeData ([1d1b6a4](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/1d1b6a4ea651556c689e22c76d4e988126b86fc9))
* **shop:** use existsSync guard instead of bare try/catch for shop page source ([3484a7c](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/3484a7c7aa6d89f0165fd662807cf9feb3694f7a))
* stabilize decoration preview scrolling ([958d1f6](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/958d1f639aaa661571c2edbdb35e18b4494697e2))
* **test:** 使用 getByRole('checkbox') 替代 span 选择器 ([79e7a74](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/79e7a749b3c4048f0c06ed8c1105ca58788d358d))
* **UI:** add missing import for AccountMenu component causing left menu not to render ([d090422](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/d09042219f06455b623e1124004097b1697447d4))

## [4.14.0](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/compare/v4.13.0...v4.14.0) (2026-08-21)

## [4.13.0](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/compare/v4.12.0...v4.13.0) (2026-08-14)

## [4.12.0](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/compare/v4.11.0...v4.12.0) (2026-08-07)

## [4.11.0](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/compare/v4.10.0...v4.11.0) (2026-07-31)

## [4.9.0](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/compare/v4.8.2...v4.9.0) (2026-07-17)

### [4.8.2](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/compare/v4.8.1...v4.8.2) (2026-07-07)

### [4.8.1](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/compare/v4.8.0...v4.8.1) (2026-07-07)

## [4.8.0](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/compare/v4.7.0...v4.8.0) (2026-07-03)

## [4.7.0](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/compare/v4.6.6...v4.7.0) (2026-06-26)

### [4.6.6](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/compare/v4.6.5...v4.6.6) (2026-06-26)

### [4.6.5](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/compare/v4.6.4...v4.6.5) (2026-06-12)

### [4.6.4](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/compare/v4.6.2...v4.6.4) (2026-06-12)

### [4.6.3](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/compare/v4.6.2...v4.6.3) (2026-06-12)

### [4.6.2](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/compare/v4.6.1...v4.6.2) (2026-06-05)

### 4.6.1 (2026-05-29)


### Features

* **Account:** add AftersalesModal component for after-sales application (ECX-8174) ([b8d0e7b](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/b8d0e7b73ee3dc8a327a4036fb3c2c7e7e6c0d20))
* **account:** consolidate points system into dashboard and remove separate points page (ECX-8100) ([920506a](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/920506a60d4e660ff473e19941ec36501d8567d0))
* **account:** implement and polish member points system (ECX-8100) ([f33f18f](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/f33f18f55d99024b3f3a844286988f06f40eec27))
* **account:** implement responsive My Orders page with status filtering and actions (ECX-8101) ([7011b92](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/7011b920dda6d79ff2d6543b8d12e226f0ff1d4f))
* add decoration admin origins configuration to .env and Dockerfile ([34fa1b0](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/34fa1b0391953b6a04c85b5b4123491a079f8409))
* **API:** update order api parameter mappings to use mapped status numerical integers over strings as per new backend specs ([f23d58c](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/f23d58cd85046d09c9802facced090769c179c8e))
* **BCShopHeader:** add H5 mobile layout based on Figma design ([e2bc079](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/e2bc079b20b9a9960c09fdf34c948b6bd08dd040))
* **BCShopHeader:** add types and test scaffold ([0cc78cc](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/0cc78ccff70ce8cfd46e8db20bcb84babfbe5c6c))
* **BCShopHeader:** create PC store header component with search and follow toggle ([d52687f](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/d52687ffc132647b25c42250652de6efcc4d9a54))
* **BCShopHeader:** extend useHomeData with optional keywords param ([6e79963](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/6e799631bce10dfb1aaf37ca6b04c2d135508852))
* **BCShopHeader:** integrate into shop homepage with keyword search support ([215993c](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/215993cc444ba87db5bd9c8aefd5521588562118))
* **BCShopHeader:** show on collections and product detail pages when shopid query param is present ([dd9d87c](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/dd9d87ca0db43177fec75d8cf6fa8f5fba5a420b))
* **cart:** add cart ([77c6227](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/77c6227a2404d7aa3c844e8768ae6376d65b07a8))
* **cart:** done cart ([f765a13](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/f765a1381f8dd2358d3b67828d97f3b8ca44ec1a))
* **cart:** 购物车 ([0f22cca](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/0f22ccad7d36c8d5afde6e9476934ae2a1907e8d))
* **checkout:** 结算页 H5 响应式适配 + i18n 国际化 ([7230f49](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/7230f498e3bc2c4a2ec5420a5f0ccf3f071c9745))
* **collection:** 商品列表页 ([b02a75f](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/b02a75f39e7b58b43da3429acf43fdf4932df402))
* **decoration:** add hover controls for admin synced chrome and deduplicate block overlays ([2f4c7d8](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/2f4c7d8284291317e31b2e32ddb87ea92f4308c4))
* **decoration:** integrate custom page rendering ([52f04fa](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/52f04fa916d17746d5522f8d7727574eb8a9e4c0))
* enhance decoration preview interactions ([4dc2095](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/4dc209518f6ffa84864609e4582c907da1addf4a))
* enhance decoration section rendering ([7d1fd1c](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/7d1fd1c121bb56c17fa1a96e3339675324df5871))
* **i18n:** BCProductFilter 组件国际化 ([520ef98](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/520ef98fc10fba5b277dc8bc46352e3863858679))
* optimize web auth and decoration experience ([47249ea](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/47249eac8e7f8bb3d72119bbc407c8e7811e16db))
* **product:** 商品详情页 i18n 国际化 ([ca95e6a](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/ca95e6afd2e17d090fa2ba347f9ee9602f1424b3))
* **scope:** bbc ([c0cf117](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/c0cf1172fcfbe00085d7ba5500ac3a401378fc13))
* **scope:** bbc ([ac7c17f](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/ac7c17fe19a310c3d67584e11454399c95795336))
* **scope:** dockerfile ([bbcdc20](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/bbcdc20980c00145bfd77f04d9dc867be8f3d85d))
* **scope:** enhance decoration preview functionality and add new components ([d478f99](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/d478f991decbdadf07200f26a6fa631b24a8eccb))
* **scope:** update dockerfile ([b0a4f2d](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/b0a4f2da76c25af684fd126bab624095e6680f40))
* **scope:** update ui ([7c80631](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/7c806315fd7a1d8fd0629140a7e824793c72b78f))
* **scope:** web build ([da77a9b](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/da77a9bb45cba525092bb84781541d215f94a595))
* **search:** 添加全局商品搜索功能 & 优化 H5 筛选组件 ([08462a0](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/08462a07a8198b4bded985bbf4a7b516572c8555))
* **shop:** add distributor_id to IItemListParams ([abcbbc0](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/abcbbc00fd29baf8cc06055a763712fb8f5deb1f))
* **shop:** create BBC store homepage at /shop/[id] ([8a11e8b](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/8a11e8bd2d7089a43bda268d100be00fda364e76))
* **shop:** extend useHomeData with optional distributorId param ([61a0a0f](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/61a0a0f079c5d266ab887183703eb547764d6899))
* **shop:** forward distributor_id in ItemApiClient.getItemList ([d67b7b2](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/d67b7b202e41661d549af652720f13a995eb7bf7))
* **skills:** add skills structure documentation and symlink setup ([c231c5c](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/c231c5cfb651153fc156245d8a44c10e39710736))
* unify decoration section appearance ([7659d04](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/7659d04bf13a8f0a3d070e472e8451021b0de59f))


### Bug Fixes

* **BCHeaderBar:** localize console log message for grid view ([102ae5e](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/102ae5ec73de7942adf97c86f876b9b5851a1c69))
* **BCHeaderBar:** update console log message for grid view ([d841556](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/d841556d711828033765c7c5671a85b828acd2a4))
* **decoration:** adjust rendering and preview flow ([c03a2c1](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/c03a2c1974ab1df83cad02a0f3a7e4468a00a49a))
* **decoration:** improve target origin determination for preview messages ([a0507d8](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/a0507d8833afe381e505374ab739ee1e0ab36352))
* **decoration:** update footer label translations and deduplicate dashed block overlays ([3ca5c44](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/3ca5c44c650891e715e76ac2519cbaf854fc3a0d))
* **scope:** update sills ([2763a36](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/2763a3652cca2335209cf5852f332c7bd2732777))
* **shop:** fix useAsyncData key collision and route param type handling ([f19d199](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/f19d199c7194d35ccdb1b1938d3daa0d7bf44640))
* **shop:** restore accidentally removed comments in useHomeData ([1d1b6a4](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/1d1b6a4ea651556c689e22c76d4e988126b86fc9))
* **shop:** use existsSync guard instead of bare try/catch for shop page source ([3484a7c](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/3484a7c7aa6d89f0165fd662807cf9feb3694f7a))
* stabilize decoration preview scrolling ([958d1f6](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/958d1f639aaa661571c2edbdb35e18b4494697e2))
* **test:** 使用 getByRole('checkbox') 替代 span 选择器 ([79e7a74](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/79e7a749b3c4048f0c06ed8c1105ca58788d358d))
* **UI:** add missing import for AccountMenu component causing left menu not to render ([d090422](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/d09042219f06455b623e1124004097b1697447d4))
* 架构优化 ([6aedb77](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/6aedb77d4ba6da95b0a4ca0c50f7b17754a7c231))
* 框架优化，公共组件 ([deaa50e](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/deaa50e871a52accf0742845a6977a19449e34e6))
* 项目架构整理 ([9949af2](https://ms-git.ishopex.cn/ecshopx/ecshopx-web/commit/9949af2d153989bee4eef864f63cadd95423c548))
