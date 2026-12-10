var PhotoSlideshow = {
  setup: function() {
    $(document).on('mouseenter', '.slide-img', function() {
      if (typeof PhotoPopup !== 'undefined' && PhotoPopup.isOpen) {
        return;
      } 
      var $box = $(this).closest('.slideshow-box');
      PhotoSlideshow.startSlideshow($box);
    });

    $(document).on('mouseleave', '.slide-img', function() {
      var $box = $(this).closest('.slideshow-box');
      PhotoSlideshow.stopSlideshow($box);
    });
  },

  startSlideshow: function($box) {
    var $slides = $box.find('.slides img');
    if ($slides.length <= 1) {
      return;
    }

    PhotoSlideshow.stopSlideshow($box);

    var $img = $box.find('.slide-img');
    var $title = $box.find('.slide-title');
    var index = $box.data('index') || 0;

    var timer = setInterval(function() {
      index = (index + 1) % $slides.length;
      $box.data('index', index);

      var $next = $slides.eq(index);
      $img.attr('src', $next.attr('src'));
      $img.attr('data-photo-id', $next.attr('data-photo-id'));
      $img.attr('data-user-id', $next.attr('data-user-id'));
      $title.text($next.attr('alt'));
    }, 1500);

    $box.data('timer', timer);
  },

  stopSlideshow: function($box) {
    var timer = $box.data('timer');
    if (timer) {
      clearInterval(timer);
      $box.data('timer', null);
    }
  }
};

$(PhotoSlideshow.setup);