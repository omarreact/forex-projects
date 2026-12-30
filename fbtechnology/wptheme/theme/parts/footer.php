<?php
/** Footer. Site Panel > Footer. Link groups are columns on wide screens and fold up on phones (site.js). */
defined('ABSPATH') || exit;
$footer = fbt_get('footer');
$link = 'block py-2.5 pl-7 transition-colors hover:text-white sm:py-1.5 sm:pl-0';
?>
<footer data-part="footer" class="bg-night px-5 pt-15 pb-7.5 text-sm text-mist md:pt-25 md:pb-12.5">
  <div class="mx-auto max-w-[77.4rem]">
    <div class="grid gap-12 <?php echo $footer['groups'] ? 'md:grid-cols-[1fr_3fr]' : ''; ?>">
      <div class="max-w-[24rem] space-y-9" data-part="foot-brand">
        <?php get_template_part('parts/logo', null, ['foot' => true]); ?>
        <?php if ($footer['blurb']) : ?><p data-part="foot-blurb"><?php echo fbt_text($footer['blurb']); ?></p><?php endif; ?>
        <?php get_template_part('parts/chat', null, ['place' => 'foot']); ?>
        <?php if ($footer['social']) : ?>
        <ul class="flex flex-wrap gap-x-5 gap-y-2" data-part="foot-social">
          <?php foreach ($footer['social'] as $item) : ?>
          <li><a href="<?php echo esc_url(fbt_url($item['url'])); ?>" class="font-semibold text-white hover:text-mint" target="_blank" rel="noopener"><?php echo fbt_text($item['label']); ?></a></li>
          <?php endforeach; ?>
        </ul>
        <?php endif; ?>
      </div>

      <?php if ($footer['groups']) : ?>
      <div class="grid sm:grid-cols-3 sm:gap-x-6 sm:gap-y-9 md:grid-cols-5" data-footer-links>
        <?php foreach ($footer['groups'] as $group) : ?>
        <details class="group border-t border-white/15 sm:border-0<?php echo fbt_hide($group['hide'] ?? []); ?>" open>
          <summary class="flex min-h-13.5 list-none items-center gap-2 text-body font-semibold text-white sm:pointer-events-none sm:mb-4 sm:min-h-0 sm:text-sm [&::-webkit-details-marker]:hidden"><?php if ($group['icon']) echo fbt_icon($group['icon'], 'size-[1.15rem] text-mint'); ?><?php echo fbt_text($group['label']); ?><?php echo fbt_icon('chevron', 'ml-auto size-4 transition-transform group-open:rotate-180 sm:hidden'); ?></summary>
          <ul class="pb-3 sm:pb-0">
            <?php foreach ($group['links'] as $item) : ?>
            <li<?php if (!empty($item['hide'])) echo ' class="' . trim(fbt_hide($item['hide'])) . '"'; ?>><a href="<?php echo esc_url(fbt_url($item['url'])); ?>" class="<?php echo $link; ?>"><?php echo fbt_text($item['label']); ?></a></li>
            <?php endforeach; ?>
          </ul>
        </details>
        <?php endforeach; ?>
      </div>
      <?php endif; ?>
    </div>
    <div class="mt-12 flex flex-wrap items-center justify-between gap-x-6 border-t border-white/15 pt-4" data-part="foot-line">
      <p class="py-2"><?php echo fbt_text($footer['copyright']); ?></p>
      <?php foreach ($footer['links'] as $item) : ?>
      <a href="<?php echo esc_url(fbt_url($item['url'])); ?>" class="py-2.5 transition-colors hover:text-white<?php echo fbt_hide($item['hide'] ?? []); ?>"><?php echo fbt_text($item['label']); ?></a>
      <?php endforeach; ?>
    </div>
  </div>
</footer>
