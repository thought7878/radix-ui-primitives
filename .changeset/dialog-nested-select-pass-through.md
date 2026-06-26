---
"@radix-ui/react-dialog": patch
---

Fixed a bug where a nested dismissable layer (e.g. `Select`) open inside a modal `Dialog` would cause the dialog to close when clicking the dialog content. The nested layer disables pointer events on the content, so the click "passes through" to the overlay below, which the dialog previously interpreted as an outside interaction. The dialog now performs a geometry check against the content's bounds and treats clicks that originate within the content as content interactions (the nested layer is responsible for dismissing itself).
