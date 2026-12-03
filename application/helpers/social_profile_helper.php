<?php
defined('BASEPATH') OR exit('No direct script access allowed');

function social_profile_hosts()
{
    return array('Instagram'=>array('instagram.com'), 'TikTok'=>array('tiktok.com'),
        'Facebook'=>array('facebook.com'), 'YouTube'=>array('youtube.com'),
        'Threads'=>array('threads.com','threads.net'));
}

function social_profile_url($url, $hosts)
{
    if (!is_string($url) || strlen($url)>1024) return FALSE;
    $url = trim($url);
    if ($url === '') return '';
    $parts = parse_url($url);
    if (!$parts || !filter_var($url, FILTER_VALIDATE_URL) || preg_match('/[\x00-\x20\\\\]/', $url)
        || ($parts['scheme'] ?? '') !== 'https' || isset($parts['user']) || isset($parts['pass']) || isset($parts['port'])) return FALSE;
    $host = preg_replace('/^www\./', '', strtolower($parts['host'] ?? ''));
    if (!in_array($host, $hosts, TRUE) || trim($parts['path'] ?? '', '/') === '') return FALSE;
    $path = trim($parts['path'], '/');
    switch ($host) {
        case 'tiktok.com':
        case 'threads.net':
        case 'threads.com':
            $profile = preg_match('~^@[a-zA-Z0-9._-]+$~D', $path);
            break;
        case 'youtube.com':
            $profile = preg_match('~^(?:@[^/?#]+|(?:channel|c|user)/[^/?#]+)$~uD', $path);
            break;
        case 'facebook.com':
            parse_str($parts['query'] ?? '', $query);
            $profile = preg_match('~^(?:[A-Za-z0-9._-]+|(?:people|p)/[^/]+/[0-9]+)$~D', $path)
                && !preg_match('~\.php$~i', $path);
            if ($path === 'profile.php') $profile = isset($query['id']) && is_string($query['id']) && ctype_digit($query['id']);
            break;
        default:
            $profile = preg_match('~^[A-Za-z0-9._]+$~D', $path);
    }
    return $profile ? $url : FALSE;
}
