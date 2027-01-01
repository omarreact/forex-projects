<?php
/** Footer: logo with text and buttons, link groups that fold up on phones, legal line, the name in large letters. Site Panel > Footer. */
defined('ABSPATH') || exit;
$footer = glb_get('footer');
$here = glb_here();
$link = fn($item, $class) => sprintf('<a href="%s" class="%s"%s>%s</a>', esc_url($url = glb_url($item['url'])), $class . glb_hide($item['hide'] ?? []), $url === $here ? ' aria-current="page"' : '', glb_text($item['label']));
?>
<footer data-part="footer" class="footer ft is-slim"><div class="ft-in">
  <div class="ft-main">
    <div class="ft-brand" data-part="foot-brand">
      <?php get_template_part('parts/logo', null, ['foot' => true]); ?>
      <?php if ($footer['blurb']) : ?><p data-part="foot-blurb"><?php echo glb_text($footer['blurb']); ?></p><?php endif; ?>
      <?php if ($footer['buttons']) : ?><div class="ft-act" data-part="foot-buttons"><?php foreach ($footer['buttons'] as $i => $button) printf('<a class="ft-btn%s" href="%s">%s%s</a>', $i ? ' is-ghost' : '', esc_url(glb_url($button['url'])), $button['icon'] ? '<i class="ft-bi">' . glb_icon($button['icon']) . '</i>' : '', glb_text($button['label'])); ?></div><?php endif; ?>
      <?php $row = $footer['social_look'] !== 'text' && glb_social_links('foot'); // icons stand in one row with the chat buttons ?>
      <?php if ($row) echo '<div class="sl-foot-row">'; ?>
      <?php get_template_part('parts/chat', null, ['place' => 'foot']); ?>
      <?php get_template_part('parts/social', null, ['place' => 'foot']); ?>
      <?php if ($row) echo '</div>'; ?>
    </div>
    <?php if ($footer['groups']) : ?>
    <nav class="ft-cols" aria-label="<?php echo glb_word('Footer', true); ?>" data-footer-links><?php foreach ($footer['groups'] as $group) : ?><details class="ft-col<?php echo glb_hide($group['hide'] ?? []); ?>" open><summary><?php if ($group['icon']) echo '<i class="ft-ic">' . glb_icon($group['icon']) . '</i>'; echo glb_text($group['label']); ?></summary><div><?php foreach ($group['links'] as $item) echo $link($item, 'ft-link'); ?></div></details><?php endforeach; ?></nav>
    <?php endif; ?>
  </div>
  <div class="ft-end" data-part="foot-line"><span><?php echo glb_text($footer['copyright']); ?></span><?php if ($footer['links']) : ?><nav aria-label="<?php echo glb_word('Legal', true); ?>"><?php foreach ($footer['links'] as $item) echo $link($item, 'ft-legal'); ?></nav><?php endif; ?></div>
</div><?php if ($footer['word']) : ?><svg class="ft-word" data-part="foot-word" viewBox="0 0 1000 142" aria-hidden="true"><defs><linearGradient id="ft-g" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1FA46A"/><stop offset=".55" stop-color="#3DBE4E"/><stop offset="1" stop-color="#A6E83C"/></linearGradient></defs><text x="0" y="104" textLength="1000" lengthAdjust="spacingAndGlyphs" fill="url(#ft-g)"><?php echo esc_html(wp_strip_all_tags($footer['word'])); ?></text></svg><?php endif; ?></footer>
