<?php
/** Closing band under articles and lists of articles. Site Panel > Closing band. Pages have their own, in the page itself. */
defined('ABSPATH') || exit;
$band = fxb_get('band');
?>
<section data-part="band" aria-label="<?php echo fxb_word('Get started', true); ?>" class="pt-[clamp(1rem,2vw,1.5rem)] pb-[clamp(4rem,7vw,6.5rem)]">
  <div class="wrap">
    <div class="relative grid <?php if ($band['drawing']) echo 'grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] '; ?>items-center overflow-hidden rounded-3xl bg-[radial-gradient(38rem_26rem_at_88%_40%,#2E7BFF,transparent_72%)] bg-royal p-[clamp(1.75rem,4.5vw,4rem)] text-ice before:absolute before:inset-0 before:bg-[repeating-linear-gradient(30deg,#FFFFFF_0px,#FFFFFF_1px,transparent_1px,transparent_43px),repeating-linear-gradient(-30deg,#FFFFFF_0px,#FFFFFF_1px,transparent_1px,transparent_43px)] before:opacity-20 before:[mask:linear-gradient(90deg,transparent_35%,#000)] max-sm:grid-cols-1 max-sm:before:opacity-12 max-sm:before:[mask:none]">
      <div class="relative">
        <h2 class="max-w-160 text-h2-band"><?php echo fxb_text($band['title']); ?></h2>
        <?php if ($band['text']) : ?><p class="mt-4 max-w-136 text-lead"><?php echo fxb_text($band['text']); ?></p><?php endif; ?>
        <?php if ($band['buttons']) : ?>
        <div class="flex mt-7 flex-wrap gap-3">
          <?php foreach ($band['buttons'] as $button) : ?><a href="<?php echo esc_url(fxb_url($button['url'])); ?>" class="btn <?php echo $button['style'] === 'white' ? 'bg-white text-deep hover:bg-ice-soft' : 'inset-ring inset-ring-white/65 hover:bg-raised'; ?> max-sm:grow max-sm:basis-full"><?php if ($button['icon']) echo fxb_icon($button['icon'], 'size-[1.4em]'); echo fxb_text($button['label']); ?></a><?php endforeach; ?>
        </div>
        <?php endif; ?>
      </div>
      <?php if ($band['drawing']) : ?><div aria-hidden="true" data-scene class="relative -my-12 h-76 max-sm:mt-6 max-sm:-mb-4 max-sm:h-44"><?php echo file_get_contents(FXB_DIR . '/content/band.svg'); ?></div><?php endif; ?>
    </div>
  </div>
</section>
