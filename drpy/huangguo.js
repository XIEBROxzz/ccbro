// 黄果短剧 - TVbox drpy 规则（试做）
// 由 HGhub 插件 huangguo.source.js（poisonhs/HGhub-Plugin v1.0.1）重写
// 上游：https://huangguoai.com/api/*（JSON 接口，实测 2026-11-30 全通）
// 已知限制：封面图床内容是 AES-CBC 加密字节，TVbox 没有图片解密机制，
//   列表/详情里的封面会显示不了，但不影响浏览、搜索、详情和播放。
//   播放地址每次现取，auth_key 10 分钟窗口内有效。
var rule = {
    title: '黄果短剧',
    host: 'https://huangguoai.com',
    url: '/api/videos?cate_id=fyclass&page=fypage&size=20',
    searchUrl: '/api/search?q=**&page=fypage&size=20',
    searchable: 2,
    quickSearch: 0,
    filterable: 0,
    headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        'Referer': 'https://huangguoai.com/',
        'Origin': 'https://huangguoai.com',
        'Accept': 'application/json, text/plain, */*'
    },
    timeout: 5000,
    class_name: '短剧&漫剧&AI换脸&AI魔改',
    class_url: '24&25&26&27',
    play_parse: false,
    推荐: `
        var res = JSON.parse(request(rule.host + '/api/videos?page=1&size=20'));
        var items = (res.data && res.data.items) || [];
        VODS = items.map(function(it) {
            return {
                vod_id: String(it.id),
                vod_name: it.title || '',
                vod_pic: it.cover ? String(it.cover).split('?')[0] : '',
                vod_remarks: it.episode_count ? ('共' + it.episode_count + '集') : (it.score ? it.score + '分' : '')
            };
        });
    `,
    一级: `
        var res = JSON.parse(input);
        var items = (res.data && res.data.items) || [];
        VODS = items.map(function(it) {
            return {
                vod_id: String(it.id),
                vod_name: it.title || '',
                vod_pic: it.cover ? String(it.cover).split('?')[0] : '',
                vod_remarks: it.episode_count ? ('共' + it.episode_count + '集') : (it.score ? it.score + '分' : '')
            };
        });
    `,
    二级: `
        var res = JSON.parse(request(rule.host + '/api/videos/' + orId));
        var d = res.data || {};
        var eps = d.episodes || [];
        var count = d.episode_count || eps.length || 1;
        var urls = [];
        var i, n;
        if (eps.length) {
            eps.sort(function(a, b) { return (a.ep_num || 0) - (b.ep_num || 0); });
            for (i = 0; i < eps.length; i++) {
                n = eps[i].ep_num;
                if (n) urls.push('第' + n + '集$' + rule.host + '/api/videos/' + d.id + '/episodes/' + n + '/playback');
            }
        }
        if (!urls.length) {
            for (n = 1; n <= count; n++) {
                urls.push('第' + n + '集$' + rule.host + '/api/videos/' + d.id + '/episodes/' + n + '/playback');
            }
        }
        VOD = {
            vod_id: String(d.id || orId),
            vod_name: d.title || '',
            vod_pic: d.cover ? String(d.cover).split('?')[0] : '',
            vod_content: d.description || '',
            vod_remarks: d.is_finished === true ? '已完结' : (d.is_finished === false ? '连载中' : ''),
            vod_play_from: '黄果短剧',
            vod_play_url: urls.join('#')
        };
    `,
    搜索: `
        var res = JSON.parse(input);
        var items = (res.data && res.data.items) || [];
        VODS = items.map(function(it) {
            return {
                vod_id: String(it.id),
                vod_name: it.title || '',
                vod_pic: it.cover ? String(it.cover).split('?')[0] : '',
                vod_remarks: it.episode_count ? ('共' + it.episode_count + '集') : (it.score ? it.score + '分' : '')
            };
        });
    `,
    lazy: `
        var res = JSON.parse(request(input, {method: 'POST', headers: {'Content-Type': 'application/json', 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36', 'Referer': 'https://huangguoai.com/', 'Origin': 'https://huangguoai.com', 'Accept': 'application/json, text/plain, */*'}, body: '{}'}));
        var streams = (res.data && res.data.streams) || {};
        var url = streams.main || streams.hevc || streams.preview || '';
        if (!url) {
            return '';
        }
        return {parse: 0, url: url};
    `
};
