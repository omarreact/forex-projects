<?php
/**
 * ForexBrokerTech - block theme generated from the HTML site.
 * inc/setup.php makes the pages. Every element of a page is one block, blocks/el.
 */
if ( ! defined( 'ABSPATH' ) ) { exit; }

define( 'GL_THEME_VERSION', '1.1.0' );
// Photos are loaded from this address, the theme does not carry them. To use another one, define it in wp-config.php.
defined( 'GL_MEDIA' ) || define( 'GL_MEDIA', 'https://fxbtech.vercel.app' );
require_once __DIR__ . '/inc/setup.php';

/* ---------------------------------------------------------------- block */
add_action( 'init', function () {
	register_block_type( __DIR__ . '/blocks/el', array( 'render_callback' => 'gl_render_el' ) );
} );

add_action( 'enqueue_block_editor_assets', function () {
	wp_add_inline_script(
		'greylabel-el-editor-script',
		'window.glTheme=' . wp_json_encode( array( 'uri' => get_template_directory_uri(), 'media' => GL_MEDIA, 'home' => home_url( '/' ) ) ) . ';',
		'before'
	);
} );

/** Placeholders to addresses: photos to GL_MEDIA, other files to the theme, links to this site. */
function gl_fix( $s ) {
	$s = (string) $s;
	// pages made by version 1.0 still use the old names of the photos
	$s = preg_replace_callback( '#(@@THEME@@/brand/photos/)(\d{10,}-[\w-]+)#', function ( $m ) {
		static $names = null;
		if ( null === $names ) { $names = json_decode( file_get_contents( __DIR__ . '/inc/photo-names.json' ), true ); }
		return $m[1] . ( isset( $names[ $m[2] ] ) ? $names[ $m[2] ] : $m[2] );
	}, $s );
	$s = str_replace( '@@THEME@@/brand/photos/', GL_MEDIA . '/assets/photos/', $s );
	return str_replace( array( '@@HOME@@/', '@@THEME@@' ), array( home_url( '/' ), get_template_directory_uri() ), $s );
}

add_filter( 'safe_style_css', function ( $p ) {
	return array_merge( $p, array( 'animation-delay', 'offset-path', 'transform-origin' ) );
} );

function gl_allowed_html() {
	static $a = null;
	if ( null !== $a ) { return $a; }
	$a = wp_kses_allowed_html( 'post' );
	$g = array( 'class' => true, 'id' => true, 'style' => true, 'role' => true, 'data-*' => true, 'aria-*' => true, 'aria-hidden' => true, 'aria-label' => true, 'aria-current' => true, 'aria-expanded' => true, 'aria-controls' => true, 'hidden' => true, 'title' => true );
	$svg = array( 'viewbox' => true, 'xmlns' => true, 'fill' => true, 'stroke' => true, 'stroke-width' => true, 'stroke-linecap' => true, 'stroke-linejoin' => true,
		'd' => true, 'cx' => true, 'cy' => true, 'r' => true, 'rx' => true, 'ry' => true, 'x' => true, 'y' => true, 'x1' => true, 'x2' => true, 'y1' => true, 'y2' => true,
		'width' => true, 'height' => true, 'points' => true, 'transform' => true, 'opacity' => true, 'fill-rule' => true, 'clip-rule' => true, 'focusable' => true,
		'text-anchor' => true, 'stroke-opacity' => true, 'fill-opacity' => true, 'offset' => true, 'stop-color' => true, 'stop-opacity' => true, 'x1' => true, 'gradientunits' => true, 'preserveaspectratio' => true,
		'textlength' => true, 'lengthadjust' => true, 'pathlength' => true, 'vector-effect' => true, 'stroke-dasharray' => true, 'stroke-dashoffset' => true, 'dominant-baseline' => true, 'font-size' => true, 'font-weight' => true, 'font-family' => true, 'letter-spacing' => true,
		'dx' => true, 'dy' => true, 'gradienttransform' => true, 'fx' => true, 'fy' => true, 'clip-path' => true, 'mask' => true, 'filter' => true, 'xmlns' => true, 'focusable' => true );
	foreach ( array( 'svg', 'path', 'g', 'circle', 'rect', 'line', 'polyline', 'polygon', 'ellipse', 'defs', 'title', 'text', 'tspan', 'lineargradient', 'radialgradient', 'stop' ) as $t ) {
		$a[ $t ] = array_merge( isset( $a[ $t ] ) ? $a[ $t ] : array(), $g, $svg );
	}
	$a['select']   = array_merge( $g, array( 'name' => true, 'required' => true, 'autocomplete' => true ) );
	$a['option']   = array_merge( $g, array( 'value' => true, 'selected' => true ) );
	$a['textarea'] = array_merge( $g, array( 'name' => true, 'rows' => true, 'cols' => true, 'required' => true, 'placeholder' => true ) );
	$a['input']    = array_merge( $g, array( 'name' => true, 'type' => true, 'value' => true, 'required' => true, 'placeholder' => true, 'maxlength' => true, 'autocomplete' => true ) );
	$a['label']    = array_merge( $g, array( 'for' => true ) );
	$media = array( 'src' => true, 'srcset' => true, 'sizes' => true, 'media' => true, 'type' => true, 'width' => true, 'height' => true, 'poster' => true, 'preload' => true,
		'autoplay' => true, 'muted' => true, 'loop' => true, 'playsinline' => true, 'controls' => true, 'disablepictureinpicture' => true, 'disableremoteplayback' => true );
	foreach ( array( 'picture', 'source', 'video', 'audio' ) as $t ) { $a[ $t ] = array_merge( isset( $a[ $t ] ) ? $a[ $t ] : array(), $g, $media ); }
	$a['canvas']  = array_merge( $g, array( 'width' => true, 'height' => true ) );
	$a['details'] = array_merge( $g, array( 'open' => true, 'name' => true ) );
	$a['summary'] = $g;
	$a['time']    = array_merge( $g, array( 'datetime' => true ) );
	foreach ( $a as $t => $attrs ) {
		if ( is_array( $attrs ) ) { $a[ $t ] = array_merge( $attrs, array( 'class' => true, 'id' => true, 'data-*' => true, 'aria-hidden' => true, 'aria-label' => true, 'role' => true,
			'aria-describedby' => true, 'aria-labelledby' => true, 'aria-controls' => true, 'aria-expanded' => true, 'aria-current' => true, 'aria-live' => true, 'aria-selected' => true,
			'aria-pressed' => true, 'aria-haspopup' => true, 'aria-valuenow' => true, 'aria-valuemin' => true, 'aria-valuemax' => true, 'aria-orientation' => true, 'aria-required' => true, 'aria-invalid' => true,
			'aria-atomic' => true, 'aria-modal' => true, 'aria-roledescription' => true, 'tabindex' => true, 'title' => true, 'hidden' => true, 'lang' => true, 'dir' => true ) ); }
	}
	return $a;
}

/**
 * Inline styles of the HTML site: CSS custom properties (--k:2, --sv-bg:url(...)) and plain declarations
 * that WordPress's own CSS filter accepts. Anything else is dropped.
 */
function gl_safe_style( $css ) {
	$out = array();
	foreach ( explode( ';', (string) $css ) as $decl ) {
		$decl = trim( $decl );
		if ( '' === $decl ) { continue; }
		if ( gl_safe_custom_prop( $decl ) ) { $out[] = $decl; continue; }
		$ok = safecss_filter_attr( $decl );
		if ( '' !== $ok ) { $out[] = $ok; }
	}
	return implode( ';', $out );
}
function gl_safe_custom_prop( $decl ) {
	if ( ! preg_match( '/^--[a-zA-Z0-9_-]+\s*:\s*(.+)$/s', $decl, $m ) ) { return false; }
	$v = $m[1];
	if ( preg_match( '/[<>{}\\\\]|expression|javascript:|@import/i', $v ) ) { return false; }
	// url() only to this site's own files and its media address
	if ( preg_match_all( '/url\(\s*([\'"]?)([^\'")]*)\1\s*\)/i', $v, $u ) ) {
		foreach ( $u[2] as $url ) {
			if ( 0 !== strpos( $url, GL_MEDIA . '/' ) && 0 !== strpos( $url, get_template_directory_uri() ) && 0 !== strpos( $url, home_url() ) && ! preg_match( '#^/[^/]#', $url ) ) { return false; }
		}
	}
	return true;
}
/* the same custom properties inside raw HTML (kses runs every style attribute through safecss_filter_attr) */
add_filter( 'safecss_filter_attr_allow_css', function ( $allow, $css ) {
	return $allow ? $allow : gl_safe_custom_prop( trim( $css ) );
}, 10, 2 );

/** True when a link points at the page being viewed (the static build marks these with aria-current). */
function gl_is_current_href( $href ) {
	static $here = null;
	if ( null === $here ) {
		$uri  = isset( $_SERVER['REQUEST_URI'] ) ? wp_unslash( $_SERVER['REQUEST_URI'] ) : '/'; // phpcs:ignore WordPress.Security.ValidatedSanitizedInput
		$here = trailingslashit( (string) wp_parse_url( $uri, PHP_URL_PATH ) );
	}
	$h = wp_parse_url( $href );
	if ( ! empty( $h['host'] ) && wp_parse_url( home_url(), PHP_URL_HOST ) !== $h['host'] ) { return false; }
	if ( empty( $h['path'] ) || ! empty( $h['fragment'] ) ) { return false; }
	return trailingslashit( $h['path'] ) === $here;
}

/** aria-current on menu and footer links written inside a text element. */
function gl_mark_current( $html ) {
	if ( false === strpos( $html, '<a' ) ) { return $html; }
	return preg_replace_callback( '/<a\b[^>]*>/i', function ( $m ) {
		$t = $m[0];
		if ( false !== strpos( $t, 'aria-current' ) || ! preg_match( '/class="[^"]*\b(mm-link|fm-link|fm-plain|ft-link|ft-legal)\b/', $t ) || ! preg_match( '/href="([^"]+)"/', $t, $h ) ) { return $t; }
		return gl_is_current_href( html_entity_decode( $h[1] ) ) ? substr( $t, 0, -1 ) . ' aria-current="page">' : $t;
	}, $html );
}

function gl_render_el( $a, $content = '' ) {
	static $tags = array( 'div', 'section', 'header', 'footer', 'main', 'nav', 'span', 'a', 'p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'ul', 'ol', 'li', 'button',
		'form', 'label', 'input', 'select', 'textarea', 'img', 'strong', 'em', 'b', 'i', 'small', 'figure', 'figcaption', 'blockquote', 'hr', 'br', 'article', 'aside',
		'picture', 'source', 'video', 'audio', 'canvas', 'details', 'summary', 'time', 'cite', 'code', 'pre', 'mark', 'sup', 'sub', 'u', 'dl', 'dt', 'dd',
		'table', 'thead', 'tbody', 'tfoot', 'tr', 'td', 'th', 'caption', 'option', 'fieldset', 'legend', 'address' );
	$tag  = isset( $a['tag'] ) ? strtolower( $a['tag'] ) : 'div';
	$kind = isset( $a['kind'] ) ? $a['kind'] : 'box';
	if ( 'raw' === $kind ) {
		return wp_kses( gl_fix( isset( $a['html'] ) ? $a['html'] : '' ), gl_allowed_html() );
	}
	if ( ! in_array( $tag, $tags, true ) ) { $tag = 'div'; }
	$attr = '';
	// the header part comes from the home page: only there does the menu bar start clear over a dark banner
	if ( ! empty( $a['cls'] ) && ! is_front_page() ) { $a['cls'] = trim( preg_replace( '/(^|\s)lf-top(?=\s|$)/', '', $a['cls'] ) ); }
	if ( ! empty( $a['cls'] ) ) { $attr .= ' class="' . esc_attr( $a['cls'] ) . '"'; }
	if ( ! empty( $a['attrs'] ) && is_array( $a['attrs'] ) ) {
		foreach ( $a['attrs'] as $k => $v ) {
			if ( ! preg_match( '/^[a-zA-Z_:][-a-zA-Z0-9_:.]*$/', $k ) || 0 === stripos( $k, 'on' ) ) { continue; }
			$v = gl_fix( $v );
			if ( 'style' === strtolower( $k ) ) {
				$v = gl_safe_style( $v );
				if ( '' !== $v ) { $attr .= ' style="' . esc_attr( $v ) . '"'; }
				continue;
			}
			if ( in_array( strtolower( $k ), array( 'href', 'src', 'action' ), true ) ) { $v = esc_url( $v ); } else { $v = esc_attr( $v ); }
			$attr .= ' ' . $k . '="' . $v . '"';
		}
	}
	// the HTML site marks the current page in the mega menu and footer links only
	if ( 'a' === $tag && ! empty( $a['attrs']['href'] ) && ! empty( $a['cls'] ) && preg_match( '/(^|\s)(mm-link|fm-link|fm-plain|ft-link|ft-legal)(\s|$)/', $a['cls'] ) && false === strpos( $attr, 'aria-current=' ) && gl_is_current_href( gl_fix( $a['attrs']['href'] ) ) ) {
		$attr .= ' aria-current="page"';
	}
	if ( 'void' === $kind ) { return '<' . $tag . $attr . '/>'; }
	if ( 'text' === $kind ) {
		return '<' . $tag . $attr . '>' . gl_mark_current( wp_kses( gl_fix( isset( $a['content'] ) ? $a['content'] : '' ), gl_allowed_html() ) ) . '</' . $tag . '>';
	}
	if ( ! empty( $a['cls'] ) && preg_match( '/(^|\s)nav-drop(\s|$)/', $a['cls'] ) && false !== strpos( $content, 'aria-current="page"' ) && false === strpos( $a['cls'], 'is-current' ) ) {
		// the photo megamenus call this state is-here
		$state = preg_match( '/(^|\s)fm-drop(\s|$)/', $a['cls'] ) ? 'is-here' : 'is-current';
		$attr  = preg_replace( '/^ class="([^"]*)"/', ' class="$1 ' . $state . '"', $attr );
	}
	return '<' . $tag . $attr . '>' . $content . '</' . $tag . '>';
}

/* Pages: print the page blocks without core's <div class="entry-content"> wrapper, so the markup matches the HTML
   site (the blog CSS styles .entry-content for articles only). Posts keep the wrapper. */
add_filter( 'render_block_core/post-content', function ( $html ) {
	if ( is_admin() || get_post_type() === 'post' ) { return $html; }
	$html = trim( $html );
	if ( 0 === strpos( $html, '<div' ) && '</div>' === substr( $html, -6 ) ) {
		$html = substr( $html, strpos( $html, '>' ) + 1, -6 );
	}
	return $html;
} );

/* keep the text exactly as written: no curly-quote conversion */
add_filter( 'run_wptexturize', '__return_false' );

/* ---------------------------------------------------------------- front end */
add_action( 'after_setup_theme', function () {
	add_theme_support( 'title-tag' );
	// the editors show pages and posts with the site's own stylesheets (same files and order as the front end)
	add_theme_support( 'editor-styles' );
	$head = get_template_directory() . '/inc/head.html';
	if ( file_exists( $head ) && preg_match_all( '#<link[^>]+href="@@THEME@@/([^"]+\.css)"#', file_get_contents( $head ), $m ) ) {
		add_editor_style( $m[1] );
	}
} );

function gl_wf_file( $name ) {
	$f = get_template_directory() . '/inc/' . $name;
	return file_exists( $f ) ? gl_fix( file_get_contents( $f ) ) : '';
}

/* Stylesheets, icons and fonts of the HTML site, printed in the same order as the static pages. */
add_action( 'wp_head', function () {
	echo '<link rel="preconnect" href="' . esc_url( GL_MEDIA ) . '"/>' . "\n";
	// WordPress puts a box around the header; without it the menu stays on top while scrolling
	echo '<style>.wp-site-blocks .wp-block-template-part{display:contents}</style>' . "\n";
	echo gl_wf_file( 'head.html' ) . "\n"; // phpcs:ignore WordPress.Security.EscapeOutput
	if ( is_front_page() ) { echo gl_wf_file( 'head-front.html' ) . "\n"; } // phpcs:ignore WordPress.Security.EscapeOutput
}, 3 );

/* Scripts: the static site's own list for the current page (jQuery, Webflow chunks, GSAP, page script), then the menu script. */
add_action( 'wp_footer', function () {
	static $db = null;
	if ( null === $db ) {
		$f  = get_template_directory() . '/inc/scripts.json';
		$db = file_exists( $f ) ? json_decode( file_get_contents( $f ), true ) : array();
	}
	if ( is_front_page() ) { $k = '/'; } elseif ( is_page() ) { $k = '/' . get_page_uri() . '/'; } elseif ( isset( $db['__post__'] ) && ( is_singular( 'post' ) || is_archive() || is_search() || is_home() ) ) { $k = '__post__'; } else { $k = '/'; }
	$list = isset( $db[ $k ] ) ? $db[ $k ] : ( isset( $db['/'] ) ? $db['/'] : array() );
	foreach ( $list as $src ) {
		echo '<script src="' . esc_url( get_template_directory_uri() . $src . '?v=' . GL_THEME_VERSION ) . '"></script>' . "\n"; // phpcs:ignore WordPress.Security.EscapeOutput
	}
	echo gl_wf_file( 'site-script.html' ) . "\n"; // phpcs:ignore WordPress.Security.EscapeOutput
}, 20 );

/* The design carries its own styles for core blocks: load no per-block core CSS. */
function gl_drop_block_css() {
	foreach ( (array) wp_styles()->queue as $h ) {
		if ( 0 === strpos( $h, 'wp-block-' ) && 'wp-block-template-skip-link' !== $h ) { wp_dequeue_style( $h ); }
	}
}
add_action( 'wp_print_styles', 'gl_drop_block_css', 1 );
add_action( 'wp_footer', 'gl_drop_block_css', 1 );
add_filter( 'should_load_separate_core_block_assets', '__return_false' );
add_filter( 'styles_inline_size_limit', '__return_zero' );

add_action( 'wp_enqueue_scripts', function () {
	foreach ( array( 'wp-block-library', 'wp-block-library-theme', 'global-styles', 'classic-theme-styles', 'core-block-supports' ) as $h ) {
		wp_dequeue_style( $h );
	}
}, 100 );
remove_action( 'wp_enqueue_scripts', 'wp_enqueue_global_styles' );
remove_action( 'wp_footer', 'wp_enqueue_global_styles', 1 );
remove_action( 'wp_head', 'wp_generator' );
remove_action( 'wp_head', 'wlwmanifest_link' );
remove_action( 'wp_head', 'rsd_link' );
remove_action( 'wp_head', 'rel_canonical' );
remove_action( 'wp_head', 'wp_robots', 1 );
remove_action( 'wp_head', 'print_emoji_detection_script', 7 );
remove_action( 'wp_print_styles', 'print_emoji_styles' );

/* <html data-wf-page data-wf-site> and <body> classes of the HTML site (Webflow interactions and the page CSS rely on them). */
function gl_page_attrs() {
	static $db = null;
	if ( null === $db ) {
		$f  = get_template_directory() . '/inc/page-attrs.json';
		$db = file_exists( $f ) ? json_decode( file_get_contents( $f ), true ) : array();
	}
	return $db;
}
add_filter( 'language_attributes', function ( $out, $doctype = 'html' ) {
	if ( is_admin() || 'html' !== $doctype ) { return $out; }
	$db = gl_page_attrs();
	if ( empty( $db['site'] ) ) { return $out; }
	if ( is_front_page() ) { $k = '/'; } elseif ( is_page() ) { $k = '/' . get_page_uri() . '/'; } else { $k = '__post__'; }
	$pg = isset( $db['pages'][ $k ] ) && $db['pages'][ $k ] ? $db['pages'][ $k ] : ( isset( $db['pages']['/'] ) ? $db['pages']['/'] : '' );
	return $out . ( $pg ? ' data-wf-page="' . esc_attr( $pg ) . '"' : '' ) . ' data-wf-site="' . esc_attr( $db['site'] ) . '"';
}, 10, 2 );
add_filter( 'body_class', function ( $c ) {
	$db = gl_page_attrs();
	if ( ! empty( $db['body'] ) ) { $c = array_merge( $c, explode( ' ', $db['body'] ) ); }
	return $c;
} );

/* ---------------------------------------------------------------- SEO (per page head data from inc/seo.json) */
function gl_seo() {
	if ( defined( 'WPSEO_VERSION' ) || defined( 'RANK_MATH_VERSION' ) || defined( 'AIOSEO_VERSION' ) ) { return null; } // an SEO plugin is active: let it handle titles and schema
	static $db = null;
	if ( null === $db ) {
		$f  = get_template_directory() . '/inc/seo.json';
		$db = file_exists( $f ) ? json_decode( file_get_contents( $f ), true ) : array();
	}
	if ( is_front_page() ) { $k = '/'; } elseif ( is_page() ) { $k = '/' . get_page_uri() . '/'; } else { return null; }
	if ( isset( $db[ $k ] ) ) { $db[ $k ]['_path'] = $k; return $db[ $k ]; }
	return null;
}

add_filter( 'pre_get_document_title', function ( $t ) {
	$s = gl_seo();
	return $s ? $s['title'] : $t;
} );

add_action( 'wp_head', function () {
	$s = gl_seo();
	if ( ! $s ) { return; }
	$url = home_url( $s['_path'] );
	echo '<meta name="description" content="' . esc_attr( $s['description'] ) . '"/>' . "\n";
	if ( ! empty( $s['keywords'] ) ) { echo '<meta name="keywords" content="' . esc_attr( $s['keywords'] ) . '"/>' . "\n"; }
	echo '<meta name="robots" content="' . esc_attr( $s['robots'] ) . '"/>' . "\n";
	echo '<link rel="canonical" href="' . esc_url( $url ) . '"/>' . "\n";
	echo '<meta property="og:title" content="' . esc_attr( $s['title'] ) . '"/><meta property="og:description" content="' . esc_attr( $s['description'] ) . '"/>';
	echo '<meta property="og:type" content="website"/><meta property="og:url" content="' . esc_url( $url ) . '"/><meta property="og:site_name" content="' . esc_attr( get_bloginfo( 'name' ) ) . '"/>';
	echo '<meta property="og:image" content="' . esc_url( GL_MEDIA . '/assets/brand/og.webp' ) . '"/><meta property="og:image:width" content="1200"/><meta property="og:image:height" content="630"/>' . "\n";
	echo '<meta name="twitter:card" content="summary_large_image"/><meta name="twitter:title" content="' . esc_attr( $s['title'] ) . '"/><meta name="twitter:description" content="' . esc_attr( $s['description'] ) . '"/>' . "\n";
	foreach ( (array) $s['ld'] as $ld ) {
		echo '<script type="application/ld+json">' . wp_json_encode( $ld, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_HEX_TAG ) . '</script>' . "\n";
	}
}, 1 );
