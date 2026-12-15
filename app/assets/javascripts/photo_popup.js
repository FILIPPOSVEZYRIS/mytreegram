var PhotoPopup = {
  isOpen: false,
  activeBox: null,
  clickTimer: null,
  
  //bonus
  currentUserId: null,
  currentPhotoId: null,
  currentLimit:5,

  setup: function() {
    if ($('#photoComments').length === 0) {
      var popupDiv = $('<div id="photoComments"></div>');
      popupDiv.hide().appendTo($('body'));
    }

    $(document).on('click', '.slide-img', PhotoPopup.handleClick);
    $(document).on('dblclick', '.slide-img', PhotoPopup.deletePhoto);
    $(document).on('click', '#closePopupLink', PhotoPopup.hidePhotoComments);
    $(document).on('click', '#submitCommentLink', PhotoPopup.submitComment);
    
    //bonus
    $(document).on('click', '#loadOlderComments', PhotoPopup.loadOlderComments);
    $(document).on('click', '#resetRecentComments', PhotoPopup.resetRecentComments);
    $(document).on('keydown', PhotoPopup.handleKeydown);
    
    
  },

  handleClick: function() {
    var imgElement = this;
    if (PhotoPopup.clickTimer) {
      clearTimeout(PhotoPopup.clickTimer);
      PhotoPopup.clickTimer = null;
    }

    PhotoPopup.clickTimer = setTimeout(function() {
      PhotoPopup.clickTimer = null;
      PhotoPopup.getPhotoComments.call(imgElement);
    }, 250);

    return false;
  },

  deletePhoto: function() {
    if (PhotoPopup.clickTimer) {
      clearTimeout(PhotoPopup.clickTimer);
      PhotoPopup.clickTimer = null;
    }

    var $img = $(this);
    var $box = $img.closest('.slideshow-box');

    if ($box.attr('data-is-owner') !== 'true') {
      return false;
    }

    var userId = $img.attr('data-user-id');
    var photoId = $img.attr('data-photo-id');
    var csrfToken = $('meta[name="csrf-token"]').attr('content');

    PhotoSlideshow.stopSlideshow($box);

    if (!confirm('Are you sure you want to delete this photo?')) {
      return false;
    }

    $.ajax({
      type: 'DELETE',
      url: '/users/' + userId + '/photos/' + photoId,
      headers: { 'X-CSRF-Token': csrfToken },
      timeout: 5000,
      success: function() {
        $box.find('.slides img[data-photo-id="' + photoId + '"]').remove();
        var $remaining = $box.find('.slides img');

        if ($remaining.length === 0) {
          $box.remove();
        } else {
          var index = $box.data('index') || 0;
          if (index >= $remaining.length) {
            index = 0;
          }
          $box.data('index', index);

          var $next = $remaining.eq(index);
          $img.attr('src', $next.attr('src'));
          $img.attr('data-photo-id', $next.attr('data-photo-id'));
          $img.attr('data-user-id', $next.attr('data-user-id'));
          $box.find('.slide-title').text($next.attr('alt'));
        }
      },
      error: function() {
        alert('Error deleting photo!');
      }
    });

    return false;
  },

  getPhotoComments: function() {
    var $img = $(this);
    var $box = $img.closest('.slideshow-box');
    
    //bonus
    PhotoPopup.currentUserId = $img.attr('data-user-id');
    PhotoPopup.currentPhotoId = $img.attr('data-photo-id');
    PhotoPopup.currentLimit = 5;
    
    PhotoPopup.activeBox = $box;
    PhotoSlideshow.stopSlideshow($box);
    
    PhotoPopup.fetchComments(PhotoPopup.currentLimit, false);

    return false;
  },
  
  fetchComments: function(limit, scrollToBottom){
    
    $.ajax({
      type: 'GET',
      url: '/users/' + PhotoPopup.currentUserId + '/photos/' + PhotoPopup.currentPhotoId,
      data: {limit: limit},
      timeout: 5000,
      success: function(data,status,xhr){
       PhotoPopup.showPhotoComments(data,status,xhr);
       var $list = $('#popup-comments-list');
       if (scrollToBottom){
        $list.scrollTop($list[0].scrollHeight);
       }else{
        $list.scrollTop(0);
       }
       $list.off('scroll').on('scroll', PhotoPopup.handleListScroll);
      }, 
       
       error: function() {
        alert('Error loading comments!');
      }
    });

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
  },
  
  handleListScroll: function() {
    var $list = $(this);
    if ($list.scrollTop() + $list.innerHeight() >= $list[0].scrollHeight - 2) {
      if ($('#loadOlderComments').length > 0) {
        PhotoPopup.loadOlderComments();
      }
    }
  },

  loadOlderComments: function() {
    PhotoPopup.currentLimit += 5;
    PhotoPopup.fetchComments(PhotoPopup.currentLimit, true);
    return false;
  },

  resetRecentComments: function() {
    PhotoPopup.currentLimit = 5;
    PhotoPopup.fetchComments(PhotoPopup.currentLimit, false);
    return false;
  },

  handleKeydown: function(e) {
    if (!PhotoPopup.isOpen) return;

    
    if ($(e.target).is('textarea, input')) return;

    var $list = $('#popup-comments-list');
    if (e.key === 'Home') {
      e.preventDefault();
      PhotoPopup.resetRecentComments();
    } else if (e.key === 'ArrowDown' || e.key === 'PageDown') {
      e.preventDefault();
      $list.scrollTop($list.scrollTop() + 50);
    } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
      e.preventDefault();
      $list.scrollTop($list.scrollTop() - 50);
    }
  },

 
};
  


$(PhotoPopup.setup);
