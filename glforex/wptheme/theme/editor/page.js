/** Settings of the page in the sidebar: name, address, search engines. */
(function (wp) {
  const { createElement: el, Fragment } = wp.element;
  const { useSelect, useDispatch } = wp.data;
  const { TextControl, TextareaControl, ToggleControl, Button } = wp.components;
  const { PluginDocumentSettingPanel } = wp.editor;
  const more = { __nextHasNoMarginBottom: true, __next40pxDefaultSize: true };

  wp.plugins.registerPlugin("glf-page", { render: () => {
    const { type, title, meta } = useSelect((select) => {
      const editor = select("core/editor");
      return { type: editor.getCurrentPostType(), title: editor.getEditedPostAttribute("title"), meta: editor.getEditedPostAttribute("meta") || {} };
    }, []);
    const { editPost } = useDispatch("core/editor");
    if (type !== "page" && type !== "post") return null;
    const set = (key) => (value) => editPost({ meta: { ...meta, [key]: value } });
    const count = (text, best) => `${(text || "").length} letters. About ${best} is best.`;
    return el(Fragment, null,
      type === "page" && el(PluginDocumentSettingPanel, { name: "glf-page", title: "Page", icon: el("span") },
        el(TextControl, { ...more, label: "Page name", value: title || "", onChange: (value) => editPost({ title: value }) }),
        el(TextControl, { ...more, label: "Category on the sitemap page", value: meta.glf_group || "", placeholder: "As the page above it", list: "glf-groups", help: "Choose one or type a new one.", onChange: set("glf_group") }),
        el("datalist", { id: "glf-groups" }, window.GLF.groups.map((name) => el("option", { key: name, value: name }))),
        el(Button, { variant: "link", href: window.GLF.panel, target: "_blank" }, "Header, footer and colors: Site Panel")),
      el(PluginDocumentSettingPanel, { name: "glf-seo", title: "Search engines", icon: el("span") },
        el(TextControl, { ...more, label: "Title", value: meta.glf_seo_title || "", placeholder: title, help: count(meta.glf_seo_title, 60), onChange: set("glf_seo_title") }),
        el(TextareaControl, { __nextHasNoMarginBottom: true, label: "Description", value: meta.glf_description || "", help: count(meta.glf_description, 155), onChange: set("glf_description") }),
        type === "page" && el(TextControl, { ...more, label: "Page above this one", value: meta.glf_parent || "", placeholder: "As set under Parent", help: "Only when it must differ from the page chosen as Parent. Name > /address/", onChange: set("glf_parent") }),
        el(ToggleControl, { __nextHasNoMarginBottom: true, label: "Keep this page out of search engines", checked: !!meta.glf_noindex, onChange: set("glf_noindex") })));
  } });
})(window.wp);
