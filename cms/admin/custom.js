/**
 * FARADID Sveltia CMS Extensions
 *
 * 1. Custom editor components for :::definition, :::note, :::quote, :::diagram
 *    matching scripts/build-content.mjs verbatim.
 * 2. Self-hosted RTL preview stylesheet (Vazirmatn, zero external CDNs).
 * 3. Safe DOM-based article preview template (no raw innerHTML injection).
 */
(function () {
  var CMS = window.CMS;
  if (!CMS) {
    console.error('Sveltia CMS global object (window.CMS) was not found.');
    return;
  }

  function escapeAttr(val) {
    return String(val || '')
      .replace(/\\/g, '\\\\')
      .replace(/"/g, '\\"')
      .replace(/\r?\n/g, ' ')
      .trim();
  }

  function unescapeAttr(val) {
    return String(val || '').replace(/\\"/g, '"').replace(/\\\\/g, '\\');
  }

  function escapeHtml(val) {
    return String(val || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // Matches :::type key="val" ... ::: safely across multiple lines
  function makeContainerPattern(type) {
    return new RegExp(
      '^:::' + type + '[ \\t]+([^\\n]+)\\n([\\s\\S]*?)\\n:::[ \\t]*$',
      'm'
    );
  }

  function parseAttrs(raw) {
    var attrs = {};
    var re = /([A-Za-z][A-Za-z0-9]*)="((?:\\"|[^"])*)"/g;
    var match;
    while ((match = re.exec(raw || '')) !== null) {
      attrs[match[1]] = unescapeAttr(match[2]);
    }
    return attrs;
  }

  // 1. Definition Block: :::definition term="..." termEn="..."\n...\n:::
  CMS.registerEditorComponent({
    id: 'faradid-definition',
    label: 'تعریف اصطلاح (Definition)',
    icon: 'menu_book',
    trigger: 'menuitem',
    collapsed: false,
    summary: '{{term}} ({{termEn}})',
    fields: [
      {
        name: 'term',
        label: 'اصطلاح فارسی (term)',
        widget: 'string',
        required: true,
      },
      {
        name: 'termEn',
        label: 'معادل انگلیسی (termEn)',
        widget: 'string',
        required: true,
      },
      {
        name: 'body',
        label: 'توضیح تعریف',
        widget: 'text',
        required: true,
      },
    ],
    pattern: makeContainerPattern('definition'),
    fromBlock: function (match) {
      var attrs = parseAttrs(match[1]);
      return {
        term: attrs.term || '',
        termEn: attrs.termEn || '',
        body: (match[2] || '').trim(),
      };
    },
    toBlock: function (data) {
      var body = String(data.body || '').trim();
      return (
        ':::definition term="' +
        escapeAttr(data.term) +
        '" termEn="' +
        escapeAttr(data.termEn) +
        '"\n' +
        body +
        '\n:::'
      );
    },
    toPreview: function (data) {
      return (
        '<div class="faradid-block faradid-definition">' +
        '<div class="faradid-definition-head">' +
        '<span>' + escapeHtml(data.term || 'اصطلاح') + '</span>' +
        '<span class="faradid-term-en">' + escapeHtml(data.termEn || '') + '</span>' +
        '</div>' +
        '<div>' + escapeHtml(data.body || '') + '</div>' +
        '</div>'
      );
    },
  });

  // 2. Editorial Note Block: :::note label="..."\n...\n:::
  CMS.registerEditorComponent({
    id: 'faradid-note',
    label: 'یادداشت تحریریه (Note)',
    icon: 'sticky_note_2',
    trigger: 'menuitem',
    collapsed: false,
    summary: '{{label}}',
    fields: [
      {
        name: 'label',
        label: 'برچسب یادداشت (label)',
        widget: 'string',
        default: 'یادداشت تحریریه',
        required: true,
      },
      {
        name: 'body',
        label: 'متن یادداشت',
        widget: 'text',
        required: true,
      },
    ],
    pattern: makeContainerPattern('note'),
    fromBlock: function (match) {
      var attrs = parseAttrs(match[1]);
      return {
        label: attrs.label || '',
        body: (match[2] || '').trim(),
      };
    },
    toBlock: function (data) {
      var body = String(data.body || '').trim();
      return ':::note label="' + escapeAttr(data.label) + '"\n' + body + '\n:::';
    },
    toPreview: function (data) {
      return (
        '<div class="faradid-block faradid-note">' +
        '<div class="faradid-note-label">' + escapeHtml(data.label || 'یادداشت') + '</div>' +
        '<div>' + escapeHtml(data.body || '') + '</div>' +
        '</div>'
      );
    },
  });

  // 3. Quote Block: :::quote attribution="..."\n...\n:::
  CMS.registerEditorComponent({
    id: 'faradid-quote',
    label: 'نقل‌قول (Quote)',
    icon: 'format_quote',
    trigger: 'menuitem',
    collapsed: false,
    summary: '{{attribution}}',
    fields: [
      {
        name: 'attribution',
        label: 'منبع یا گوینده (attribution)',
        widget: 'string',
        required: true,
      },
      {
        name: 'body',
        label: 'متن نقل‌قول',
        widget: 'text',
        required: true,
      },
    ],
    pattern: makeContainerPattern('quote'),
    fromBlock: function (match) {
      var attrs = parseAttrs(match[1]);
      return {
        attribution: attrs.attribution || '',
        body: (match[2] || '').trim(),
      };
    },
    toBlock: function (data) {
      var body = String(data.body || '').trim();
      return (
        ':::quote attribution="' +
        escapeAttr(data.attribution) +
        '"\n' +
        body +
        '\n:::'
      );
    },
    toPreview: function (data) {
      return (
        '<blockquote class="faradid-block faradid-quote">' +
        '<div>' + escapeHtml(data.body || '') + '</div>' +
        '<footer>— ' + escapeHtml(data.attribution || '') + '</footer>' +
        '</blockquote>'
      );
    },
  });

  // 4. Diagram Block: :::diagram id="..."\n...\n:::
  CMS.registerEditorComponent({
    id: 'faradid-diagram',
    label: 'نمودار درون‌برنامه‌ای (Diagram)',
    icon: 'account_tree',
    trigger: 'menuitem',
    collapsed: false,
    summary: '{{id}}',
    fields: [
      {
        name: 'id',
        label: 'شناسهٔ نمودار (id)',
        widget: 'select',
        required: true,
        options: [
          { label: 'جریان رمزنگاری سرتاسری (e2ee-flow)', value: 'e2ee-flow' },
          { label: 'سفر بستهٔ داده (packet-journey)', value: 'packet-journey' },
          { label: 'کلیدهای نامتقارن (asymmetric-keys)', value: 'asymmetric-keys' },
          { label: 'لایه‌های اعتماد صفر (zero-trust-layers)', value: 'zero-trust-layers' },
          { label: 'تونل VPN (vpn-tunnel)', value: 'vpn-tunnel' },
          { label: 'توکن‌های مدل زبانی (llm-tokens)', value: 'llm-tokens' },
        ],
      },
      {
        name: 'caption',
        label: 'شرح زیر نمودار (caption)',
        widget: 'text',
        required: true,
      },
    ],
    pattern: makeContainerPattern('diagram'),
    fromBlock: function (match) {
      var attrs = parseAttrs(match[1]);
      return {
        id: attrs.id || '',
        caption: (match[2] || '').trim(),
      };
    },
    toBlock: function (data) {
      var caption = String(data.caption || '').trim();
      return ':::diagram id="' + escapeAttr(data.id) + '"\n' + caption + '\n:::';
    },
    toPreview: function (data) {
      return (
        '<figure class="faradid-block faradid-diagram">' +
        '<div class="faradid-diagram-badge">' + escapeHtml(data.id || 'diagram') + '</div>' +
        '<figcaption>' + escapeHtml(data.caption || '') + '</figcaption>' +
        '</figure>'
      );
    },
  });

  // Expose patterns for automated round-trip verification when loaded in Node
  if (typeof window !== 'undefined') {
    CMS.registerPreviewStyle('./preview.css');

    // Safe RTL preview template built with Sveltia's h() (no raw HTML injection)
    if (typeof window.h === 'function') {
      var h = window.h;
      CMS.registerPreviewTemplate('articles', function (props) {
        var entry = props.entry;
        var title = entry.getIn(['data', 'title']) || 'بدون عنوان';
        var subtitle = entry.getIn(['data', 'subtitle']) || '';
        var author = entry.getIn(['data', 'author']) || '';
        var authorRole = entry.getIn(['data', 'authorRole']) || '';
        var updatedDate = entry.getIn(['data', 'updatedDate']) || '';
        var readTime = entry.getIn(['data', 'readTimeMin']) || '';
        var image = entry.getIn(['data', 'image']);
        var imageAlt = entry.getIn(['data', 'imageAlt']) || '';
        var imageAsset = image && props.getAsset ? props.getAsset(image) : null;

        return h(
          'article',
          { className: 'faradid-preview-article', dir: 'rtl' },
          h('h1', null, title),
          subtitle ? h('p', { className: 'faradid-preview-subtitle' }, subtitle) : null,
          h(
            'div',
            { className: 'faradid-preview-meta' },
            author ? h('span', null, author + (authorRole ? ' — ' + authorRole : '')) : null,
            updatedDate ? h('span', null, 'به‌روزرسانی: ' + updatedDate) : null,
            readTime ? h('span', null, String(readTime) + ' دقیقه مطالعه') : null
          ),
          imageAsset
            ? h('img', {
                className: 'faradid-preview-image',
                src: imageAsset.toString(),
                alt: imageAlt,
              })
            : null,
          h('div', { className: 'faradid-preview-body' }, props.widgetFor('body'))
        );
      });
    }

    CMS.init();
  }
})();
