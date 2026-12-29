<?php
/**
 * ForexGreyLabel theme.
 *
 * The site looks exactly like the ForexGreyLabel.io HTML site because it uses the same files: the Tailwind CDN,
 * the same tailwind.config.js and app.js, and the same HTML markup, stored as one Element block per HTML element
 * (inc/element-block.php) so each element can be edited on its own. The theme adds no CSS of its own, and
 * WordPress's own front-end CSS is switched off so it cannot change the design.
 *
 * @package forexgreylabel
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'FGL_VERSION', '2.1.1' );
define( 'FGL_DIR', get_template_directory() );

require FGL_DIR . '/inc/no-wp-css.php';
require FGL_DIR . '/inc/element-block.php';
require FGL_DIR . '/inc/forms.php';
require FGL_DIR . '/inc/seo.php';
require FGL_DIR . '/inc/setup.php';

add_action( 'after_setup_theme', function () {
	add_theme_support( 'title-tag' );
	add_theme_support( 'responsive-embeds' );
	add_theme_support( 'html5', array( 'search-form', 'gallery', 'caption', 'style', 'script' ) );
	// Block editor only: the HTML site's fonts and Tailwind's output for its classes, so Element blocks
	// look like the site in the editor. Never loaded on the site, which uses the Tailwind CDN.
	add_theme_support( 'editor-styles' );
	add_editor_style( array(
		'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Jost:wght@500;600;700&display=swap',
		'assets/editor/tailwind.css',
	) );
} );

/**
 * <html> classes of the HTML site. tailwind.config.js removes "dark" before the page is drawn when a visitor
 * chose the light theme; app.js handles the switch button.
 */
add_filter( 'language_attributes', function ( $output, $doctype ) {
	if ( 'html' !== $doctype || is_admin() ) {
		return $output;
	}
	return $output . ' class="dark scroll-smooth [color-scheme:light] dark:[color-scheme:dark] [&amp;.theme-switching_*]:!transition-colors [&amp;.theme-switching_*]:!duration-300"';
}, 10, 2 );

/** <body> classes of the HTML site. */
add_filter( 'body_class', function ( $classes ) {
	return array_merge( $classes, explode( ' ', 'bg-mist-900 dark:bg-ink-900 font-sans text-ink-900/80 dark:text-white/80 antialiased selection:bg-brand selection:text-onbrand' ) );
} );

/** Head of the HTML site: theme colour, icon, fonts, the Tailwind CDN and its config. */
add_action( 'wp_head', function () {
	echo '<meta name="theme-color" content="#111313">' . "\n";
	// A site icon chosen in Settings > General wins; otherwise the theme's brand icon.
	if ( ! has_site_icon() ) {
		echo '<link rel="icon" href="' . esc_url( get_theme_file_uri( 'assets/img/brand/favicon-32.png' ) ) . '" sizes="32x32" type="image/png">' . "\n";
		echo '<link rel="apple-touch-icon" href="' . esc_url( get_theme_file_uri( 'assets/img/brand/apple-touch-icon.png' ) ) . '">' . "\n";
	}
	echo '<link rel="preconnect" href="https://fonts.googleapis.com">' . "\n";
	echo '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>' . "\n";
}, 2 );

add_action( 'wp_enqueue_scripts', function () {
	// phpcs:ignore WordPress.WP.EnqueuedResourceParameters.MissingVersion -- the Google Fonts URL must stay as it is.
	wp_enqueue_style( 'fgl-fonts', 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Jost:wght@500;600;700&display=swap', array(), null );
	// phpcs:ignore WordPress.WP.EnqueuedResourceParameters.MissingVersion -- the Tailwind CDN takes no version argument.
	wp_enqueue_script( 'tailwindcss', 'https://cdn.tailwindcss.com', array(), null, false );
	wp_enqueue_script( 'fgl-tailwind-config', get_theme_file_uri( 'assets/js/tailwind.config.js' ), array( 'tailwindcss' ), FGL_VERSION, false );
	wp_enqueue_script( 'fgl-app', get_theme_file_uri( 'assets/js/app.js' ), array(), FGL_VERSION, array( 'in_footer' => true, 'strategy' => 'defer' ) );
	wp_enqueue_script( 'fgl-wp', get_theme_file_uri( 'assets/js/wp.js' ), array( 'fgl-app' ), FGL_VERSION, array( 'in_footer' => true, 'strategy' => 'defer' ) );
	wp_localize_script( 'fgl-wp', 'fglWp', array(
		'home'  => untrailingslashit( wp_make_link_relative( home_url( '/' ) ) ) . '/',
		'ajax'  => admin_url( 'admin-ajax.php' ),
		'nonce' => wp_create_nonce( 'fgl_form' ),
		'error' => __( 'Sorry, your message could not be sent. Please email us at sales@forexgreylabel.io.', 'forexgreylabel' ),
	) );
} );
