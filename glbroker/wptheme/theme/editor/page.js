/** Settings of the page in the sidebar: name, address on search engines, the green band. */
(function (wp) {
  const { createElement: el, Fragment } = wp.element;
  const { useSelect, useDispatch } = wp.data;
  const { TextControl, TextareaControl, ToggleControl, Button } = wp.components;
  const { PluginDocumentSettingPanel } = wp.editor;
  const more = { __nextHasNoMarginBottom: true, __next40pxDefaultSize: true };

  wp.plugins.registerPlugin("glb-page", { render: () => {
    const { type, title, meta } = useSelect((select) => {
      const editor = select("core/editor");
      return { type: editor.getCurrentPostType(), title: editor.getEditedPostAttribute("title"), meta: editor.getEditedPostAttribute("meta") || {} };
    }, []);
    const { editPost } = useDispatch("core/editor");
    if (type !== "page" && type !== "post") return null;
    const set = (key) => (value) => editPost({ meta: { ...meta, [key]: value } });
    const count = (text, best) => `${(text || "").length} letters. About ${best} is best.`;
    return el(Fragment, null,
      type === "page" && el(PluginDocumentSettingPanel, { name: "glb-page", title: "Page", icon: el("span") },
        el(TextControl, { ...more, label: "Page name", value: title || "", onChange: (value) => editPost({ title: value }) }),
        el(ToggleControl, { __nextHasNoMarginBottom: true, label: "Show the green band above the footer", checked: meta.glb_band !== "no", onChange: (on) => set("glb_band")(on ? "" : "no") }),
        el(TextControl, { ...more, label: "Category on the sitemap page", value: meta.glb_group || "", placeholder: "As the page above it", list: "glb-groups", help: "Choose one or type a new one.", onChange: set("glb_group") }),
        el("datalist", { id: "glb-groups" }, window.GLB.groups.map((name) => el("option", { key: name, value: name }))),
        el(Button, { variant: "link", href: window.GLB.panel, target: "_blank" }, "Header, footer and colors: Site Panel")),
      el(PluginDocumentSettingPanel, { name: "glb-seo", title: "Search engines", icon: el("span") },
        el(TextControl, { ...more, label: "Title", value: meta.glb_seo_title || "", placeholder: title, help: count(meta.glb_seo_title, 60), onChange: set("glb_seo_title") }),
        el(TextareaControl, { __nextHasNoMarginBottom: true, label: "Description", value: meta.glb_description || "", help: count(meta.glb_description, 155), onChange: set("glb_description") }),
        type === "page" && el(TextControl, { ...more, label: "Page above this one", value: meta.glb_parent || "", placeholder: "As set under Parent", help: "Only when it must differ from the page chosen as Parent. Name > /address/", onChange: set("glb_parent") }),
        el(ToggleControl, { __nextHasNoMarginBottom: true, label: "Keep this page out of search engines", checked: !!meta.glb_noindex, onChange: set("glb_noindex") })));
  } });
})(window.wp);
