<?php
/** Footer: logo with text, link groups, and a last line with the legal pages. Site Panel > Footer. */
defined('ABSPATH') || exit;
$footer = fxb_get('footer');
$link = 'inline-flex min-h-[2.3rem] items-center text-mist transition-colors duration-150 hover:text-cyan max-sm:min-h-11';
$count = count($footer['groups']);
$columns = [1 => 'grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)]', 2 => 'grid-cols-[minmax(0,1.9fr)_repeat(2,minmax(0,1fr))]', 3 => 'grid-cols-[minmax(0,1.9fr)_repeat(3,minmax(0,1fr))]', 4 => 'grid-cols-[minmax(0,1.9fr)_repeat(4,minmax(0,1fr))]'][min(4, $count)] ?? '';
$list = fn($items) => implode('', array_map(fn($item) => sprintf('<a href="%s" class="%s">%s</a>', esc_url(fxb_url($item['url'])), $link . fxb_hide($item['hide'] ?? []), fxb_text($item['label'])), $items));
?>
<footer data-part="footer" class="border-t border-rule bg-footer text-base leading-[1.2rem] text-steel max-[768px]:leading-[1.05rem] max-[480px]:leading-[.9rem]">
  <div data-part="foot-box" class="mx-auto w-[min(80rem,100%_-_2.5rem)] pt-[clamp(2.75rem,5vw,4rem)] pb-5 max-sm:w-[calc(100%_-_2rem)]">
    <div data-footer-links class="grid <?php echo $columns; ?> gap-y-10 gap-x-8 max-md:grid-cols-3 max-sm:grid-cols-2 max-sm:gap-y-8 max-sm:gap-x-5">
      <div data-part="foot-brand" class="max-md:col-span-full">
        <?php get_template_part('parts/logo', null, ['foot' => true]); ?>
        <?php if ($footer['blurb']) : ?><p data-part="foot-blurb" class="mt-[1.1rem] max-w-92 leading-[1.6] max-md:max-w-136"><?php echo fxb_text($footer['blurb']); ?></p><?php endif; ?>
        <?php get_template_part('parts/chat', null, ['place' => 'foot']); ?>
        <?php if ($footer['social']) : ?>
        <ul class="mt-4 flex flex-wrap gap-x-5" data-part="foot-social">
          <?php foreach ($footer['social'] as $item) : ?><li><a href="<?php echo esc_url(fxb_url($item['url'])); ?>" class="<?php echo $link; ?> font-semibold" target="_blank" rel="noopener"><?php echo fxb_text($item['label']); ?></a></li><?php endforeach; ?>
        </ul>
        <?php endif; ?>
      </div>
      <?php foreach ($footer['groups'] as $group) : ?>
      <nav data-foot-group aria-label="<?php echo esc_attr(wp_strip_all_tags($group['label'])); ?>" class="flex flex-col<?php echo fxb_hide($group['hide'] ?? []); ?>"><b class="mb-[.45rem] font-heading text-[1.1rem] font-medium leading-[1.3] text-frost"><?php echo fxb_text($group['label']); ?></b><?php echo $list($group['links']); ?></nav>
      <?php endforeach; ?>
    </div>
    <div data-part="foot-line" class="flex mt-9 flex-wrap items-center justify-between gap-y-1 gap-x-8 border-t border-rule pt-4 max-sm:flex-col-reverse max-sm:items-start">
      <span><?php echo fxb_text($footer['copyright']); ?></span>
      <?php if ($footer['links']) : ?><nav aria-label="Legal" class="flex flex-wrap gap-x-6"><?php echo $list($footer['links']); ?></nav><?php endif; ?>
    </div>
  </div>
</footer>
