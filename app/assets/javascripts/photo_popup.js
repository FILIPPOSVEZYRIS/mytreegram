var PhotoPopup = {
  isOpen: false,
  activeBox: null,

  setup: function() {
    if ($('#photoComments').length === 0) {
      var popupDiv = $('<div id="photoComments"></div>');
      popupDiv.hide().appendTo($('body'));
    }

    $(document).on('click', '.slide-img', PhotoPopup.getPhotoComments);
    $(document).on('click', '#closePopupLink', PhotoPopup.hidePhotoComments);
    $(document).on('click', '#submitCommentLink', PhotoPopup.submitComment);
  },

  getPhotoComments: function() {
    var $img = $(this);
    var $box = $img.closest('.slideshow-box');
    var userId = $img.attr('data-user-id');
    var photoId = $img.attr('data-photo-id');

    PhotoPopup.activeBox = $box;
    PhotoSlideshow.stopSlideshow($box);

    $.ajax({
      type: 'GET',
      url: '/users/' + userId + '/photos/' + photoId,
      timeout: 5000,
      success: PhotoPopup.showPhotoComments,
      error: function(xhrObj, textStatus, exception) {
        alert('Error loading comments!');
      }
    });

    return false;
  },

  showPhotoComments: function(data, requestStatus, xhrObject) {
    var oneFourth = Math.ceil($(window).width() / 4);
    $('#photoComments')
      .css({ 'left': oneFourth, 'width': 2 * oneFourth, 'top': 150 })
      .html(data)
      .show();

    PhotoPopup.isOpen = true;
    return false;
  },

  submitComment: function() {
    var commentText = $.trim($('#new-comment-text').val());
    if (commentText === '') {
      return false;
    }

    var url = $(this).attr('href');
    var csrfToken = $('meta[name="csrf-token"]').attr('content');

    $.ajax({
      type: 'POST',
      url: url,
      headers: { 'X-CSRF-Token': csrfToken },
      data: { comment: { text: commentText } },
      timeout: 5000,
      success: PhotoPopup.showPhotoComments,
      error: function(xhrObj, textStatus, exception) {
        alert('Error submitting comment!');
      }
    });

    return false;
  },

  hidePhotoComments: function(e) {
    $('#photoComments').hide();
    PhotoPopup.isOpen = false;

    if (PhotoPopup.activeBox) {
      var $img = PhotoPopup.activeBox.find('.slide-img');
      var rect = $img[0].getBoundingClientRect();
      if (e.clientX >= rect.left && e.clientX <= rect.right &&
          e.clientY >= rect.top && e.clientY <= rect.bottom) {
        PhotoSlideshow.startSlideshow(PhotoPopup.activeBox);
      }
      PhotoPopup.activeBox = null;
    }

    return false;
  }
};

$(PhotoPopup.setup);