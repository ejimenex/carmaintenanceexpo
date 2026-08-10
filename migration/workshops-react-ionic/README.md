# Angular/Ionic -> React/Ionic migration (workShops)

This folder contains a direct translation of the Angular feature `workShops` to React + Ionic.

## File mapping

- `workShops.routes.ts` -> `routes/workshopsRoutes.tsx`
- `interfaces/work-shop.interface.ts` -> `types/workshop.ts`
- `services/work-shops-form.service.ts` -> `services/workshopForm.ts`
- `crud/list/work-shops-list.component.*` -> `pages/WorkshopsListPage.tsx`
- `crud/add/work-shops-add.component.*` -> `pages/WorkshopAddPage.tsx`
- `crud/edit/work-shops-edit.component.*` -> `pages/WorkshopEditPage.tsx`
- `crud/detail/work-shops-detail.component.ts` -> `pages/WorkshopDetailPage.tsx`
- `crud/view/workshop-view-modal.component.*` -> `components/WorkshopViewModal.tsx`
- `crud/near-me/workshops-near-me.component.*` -> `pages/WorkshopsNearMePage.tsx`

## Important

- `services/workshopApi.ts` is intentionally scaffolded and must be connected to your existing HTTP client.
- `WorkshopsNearMePage.tsx` uses a placeholder Google API key.
- Translation keys were replaced with plain strings; connect your i18n provider if needed.

## How to integrate

1. Add the routes from `routes/workshopsRoutes.tsx` into your app router.
2. Implement API methods in `services/workshopApi.ts`.
3. Reapply your CSS theme (the source SCSS was complex and can be ported incrementally).
