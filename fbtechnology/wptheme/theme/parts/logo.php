<?php
/** The logo. In the header it uses the dark-on-white version, in the footer the white one. */
defined('ABSPATH') || exit;
$brand = fbt_get('brand');
$foot = !empty($args['foot']);
$key = $foot && $brand['dark'] ? 'dark' : 'image';
?>
<a href="<?php echo esc_url(home_url('/')); ?>" data-part="<?php echo $foot ? 'foot-logo' : 'logo'; ?>" class="inline-flex items-center gap-2 text-[1.05rem] leading-none font-semibold tracking-[-.01em] whitespace-nowrap <?php echo $foot ? 'text-white' : 'text-navy'; ?>" aria-label="<?php echo esc_attr($brand['alt']); ?> home">
<?php if ($brand['type'] === 'image' && $brand[$key]) : ?>
  <img src="<?php echo esc_url(fbt_url($brand[$key])); ?>"<?php if ($brand[$key . '_w']) printf(' width="%d" height="%d"', $brand[$key . '_w'], $brand[$key . '_h']); ?> alt="" class="<?php echo $foot ? 'h-13' : 'h-11 max-sm:h-10 max-[24rem]:h-9 max-[22rem]:h-8'; ?> w-auto">
<?php else : ?>
  <img src="<?php echo esc_url(fbt_url('/assets/brand/symbol.webp')); ?>" width="36" height="36" alt="" data-symbol class="size-9<?php if ($foot) echo ' rounded-md bg-white p-[3px]'; ?>">
  <span><?php echo fbt_text($brand['first']); ?> <span class="<?php echo $foot ? 'text-[#B8C0CC]' : 'text-ink'; ?>"><?php echo fbt_text($brand['second']); ?></span></span>
<?php endif; ?>
</a>
