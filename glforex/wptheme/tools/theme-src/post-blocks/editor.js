(function (wp) {
  var el = wp.element.createElement, be = wp.blockEditor, cm = wp.components;
  var PARTS = [
    ['header', 'Post header'], ['progress', 'Reading progress bar'], ['featured', 'Featured image'], ['toc-mobile', 'Contents (phones)'],
    ['foot', 'Tags, share, author, previous/next'], ['aside', 'Sidebar: contents, share, call to action'], ['related', 'Related posts'],
    ['comments', 'Comments'], ['archive-header', 'Post list header'], ['archive-grid', 'Post list'], ['latest', 'Latest posts']
  ];
  wp.blocks.registerBlockType('greylabel/post', {
    edit: function (props) {
      var part = props.attributes.part, label = (PARTS.filter(function (p) { return p[0] === part; })[0] || [part, part])[1];
      return el('div', be.useBlockProps({ className: 'gl-post-part' }),
        el(be.InspectorControls, null, el(cm.PanelBody, { title: 'Blog part' },
          el(cm.SelectControl, { label: 'Part', value: part, options: PARTS.map(function (p) { return { value: p[0], label: p[1] }; }),
            onChange: function (v) { props.setAttributes({ part: v }); } }))),
        el(wp.serverSideRender, { block: 'greylabel/post', attributes: props.attributes, urlQueryArgs: { post_id: props.context.postId || 0 },
          EmptyResponsePlaceholder: function () { return el('div', { style: { padding: '1.2rem', border: '1px dashed #9aa', borderRadius: '8px', font: '14px sans-serif' } }, label + ' (filled from the post on the live site)'); } }));
    },
    save: function () { return null; }
  });
})(window.wp);
