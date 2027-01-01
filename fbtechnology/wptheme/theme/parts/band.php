<?php
/** Green band above the footer. Site Panel > Call to action. */
defined('ABSPATH') || exit;
$band = fbt_get('band');
?>
<section data-part="band" class="bg-emerald py-[clamp(2.75rem,5vw,4.25rem)] [--heading:#fff]" aria-label="<?php echo fbt_word('Get started', true); ?>">
  <div class="wrap flex flex-wrap items-center justify-between gap-x-16 gap-y-6">
    <h2 class="max-w-[40rem] text-[clamp(1.7rem,2.9vw,2.6rem)] leading-[1.14] tracking-[-.025em]"><?php echo fbt_text($band['title']); ?></h2>
    <?php if ($band['buttons']) : ?>
    <div class="flex flex-wrap gap-3 max-sm:w-full">
      <?php foreach ($band['buttons'] as $button) : ?>
      <a href="<?php echo esc_url(fbt_url($button['url'])); ?>" class="btn <?php echo $button['style'] === 'white' ? 'btn-line' : 'inset-ring inset-ring-white/75'; ?>"><?php echo fbt_text($button['label']); ?></a>
      <?php endforeach; ?>
    </div>
    <?php endif; ?>
  </div>
</section>
