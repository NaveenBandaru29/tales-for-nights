// The library names the box around each list, which screen readers ignore. Name
// the control itself.
export const selectName = (name: string) => ({
    "aria-label": undefined,
    SelectDisplayProps: { "aria-label": name },
});
