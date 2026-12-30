/** Settings of the page in the sidebar: name, address, search engines. */
(function (wp) {
  const { createElement: el, Fragment } = wp.element;
  const { useSelect, useDispatch } = wp.data;
  const { TextControl, TextareaControl, ToggleControl, Button } = wp.components;
  const { PluginDocumentSettingPanel } = wp.editor;
  const more = { __nextHasNoMarginBottom: true, __next40pxDefaultSize: true };

  wp.plugins.registerPlugin("fxb-page", { render: () => {
    const { type, title, meta } = useSelect((select) => {
      const editor = select("core/editor");
      return { type: editor.getCurrentPostType(), title: editor.getEditedPostAttribute("title"), meta: editor.getEditedPostAttribute("meta") || {} };
    }, []);
    const { editPost } = useDispatch("core/editor");
    if (type !== "page" && type !== "post") return null;
    const set = (key) => (value) => editPost({ meta: { ...meta, [key]: value } });
    const count = (text, best) => `${(text || "").length} letters. About ${best} is best.`;
    return el(Fragment, null,
      type === "page" && el(PluginDocumentSettingPanel, { name: "fxb-page", title: "Page", icon: el("span") },
        el(TextControl, { ...more, label: "Page name", value: title || "", onChange: (value) => editPost({ title: value }) }),
        el(TextControl, { ...more, label: "Category on the sitemap page", value: meta.fxb_group || "", placeholder: "As the page above it", list: "fxb-groups", help: "Choose one or type a new one.", onChange: set("fxb_group") }),
        el("datalist", { id: "fxb-groups" }, window.FXB.groups.map((name) => el("option", { key: name, value: name }))),
        el(Button, { variant: "link", href: window.FXB.panel, target: "_blank" }, "Header, footer and colors: Site Panel")),
      el(PluginDocumentSettingPanel, { name: "fxb-seo", title: "Search engines", icon: el("span") },
        el(TextControl, { ...more, label: "Title", value: meta.fxb_seo_title || "", placeholder: title, help: count(meta.fxb_seo_title, 60), onChange: set("fxb_seo_title") }),
        el(TextareaControl, { __nextHasNoMarginBottom: true, label: "Description", value: meta.fxb_description || "", help: count(meta.fxb_description, 155), onChange: set("fxb_description") }),
        type === "page" && el(TextControl, { ...more, label: "Page above this one", value: meta.fxb_parent || "", placeholder: "As set under Parent", help: "Only when it must differ from the page chosen as Parent. Name > /address/", onChange: set("fxb_parent") }),
        el(ToggleControl, { __nextHasNoMarginBottom: true, label: "Keep this page out of search engines", checked: !!meta.fxb_noindex, onChange: set("fxb_noindex") })));
  } });
})(window.wp);
