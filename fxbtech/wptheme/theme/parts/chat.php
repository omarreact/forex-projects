<?php
/** Round WhatsApp and Telegram buttons in the header (place "bar") and the footer ("foot"). Site Panel > Header or Footer. */
defined('ABSPATH') || exit;
$links = fxb_chat_links($args['place']);
if (!$links) return;
$bar = $args['place'] === 'bar';
$colors = ['whatsapp' => 'bg-[#128C4A]', 'telegram' => 'bg-[#1B82BF]'];
?>
<div data-part="<?php echo $args['place']; ?>-chat" class="flex items-center gap-2<?php echo $bar ? ' max-sm:gap-1.5' : ' mt-5'; ?>">
  <?php foreach ($links as $name => [$label, $url]) : ?>
  <a href="<?php echo esc_url($url); ?>" target="_blank" rel="noopener" aria-label="<?php echo $label; ?>, <?php echo fxb_word('opens in a new tab', true); ?>" class="grid size-10 shrink-0 place-items-center rounded-full <?php echo $colors[$name]; ?> text-white transition-transform duration-200 hover:scale-110 <?php echo $bar ? 'max-sm:size-9' : 'max-md:size-11'; ?>"><?php echo str_replace('class="icon ', 'class="', fxb_icon($name, 'size-5 fill-current')); ?></a>
  <?php endforeach; ?>
</div>
