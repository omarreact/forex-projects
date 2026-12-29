<?php
/** The logo. In the header it uses the dark-on-white version, in the footer the white one. */
defined('ABSPATH') || exit;
$brand = fbt_get('brand');
$foot = !empty($args['foot']);
$key = $foot && $brand['dark'] ? 'dark' : 'image';
?>
<a href="<?php echo esc_url(home_url('/')); ?>" data-part="<?php echo $foot ? 'foot-logo' : 'logo'; ?>" class="inline-flex items-center gap-2 text-[1.05rem] leading-none font-semibold tracking-[-.01em] whitespace-nowrap <?php echo $foot ? 'text-white' : 'text-navy'; ?>" aria-label="<?php echo esc_attr($brand['alt']); ?> home">
<?php if ($brand['type'] === 'image' && $brand[$key]) : ?>
  <img src="<?php echo esc_url(fbt_url($brand[$key])); ?>"<?php if ($brand[$key . '_w']) printf(' width="%d" height="%d"', $brand[$key . '_w'], $brand[$key . '_h']); ?> alt="" class="h-9 w-auto">
<?php else : ?>
  <svg viewBox="0 0 32 32" class="size-[30px] fill-current" aria-hidden="true">
    <rect x="5" y="5" width="22" height="6" rx="1.5" class="<?php echo $foot ? 'fill-[#0B8F5E]' : 'fill-emerald'; ?>" />
    <rect x="5" y="13" width="16" height="6" rx="1.5" />
    <rect x="5" y="21" width="9" height="6" rx="1.5" />
  </svg>
  <span><?php echo fbt_text($brand['first']); ?> <span class="<?php echo $foot ? 'text-[#B8C0CC]' : 'text-ink'; ?>"><?php echo fbt_text($brand['second']); ?></span></span>
<?php endif; ?>
</a>
