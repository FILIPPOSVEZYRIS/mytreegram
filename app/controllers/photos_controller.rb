class PhotosController < ApplicationController
  def create
    @user = User.find(params[:user_id])
    if params[:photo] == nil

      flash[:alert] = "Please upload a photo"
      redirect_to :back
    else
    @photo = Photo.create(photo_params)
      @photo.user_id = @user.id
      @photo.save
      flash[:notice] = "Successfully uploaded a photo"
      redirect_to user_path(@user)
    end
  end

  def new
    @user = User.find(params[:user_id])
    @photo = Photo.create()
  end

  def destroy
  @photo = Photo.find(params[:id])
  if @photo.user_id == current_user.id
    @photo.destroy
    if request.xhr?
      head :ok
    else
      flash[:notice] = "Photo deleted!"
      redirect_to user_path(current_user)
    end
  else
    if request.xhr?
      head :forbidden
    else
      flash[:alert] = "You cannot delete this photo."
      redirect_to :back
    end
  end
end

  def show
  @photo = Photo.find(params[:id])
  limit = (params[:limit] || 5).to_i
  @comments = @photo.comments.order(created_at: :desc).limit(limit)
  @total_comments = @photo.comments.count
  render(partial: 'comments_popup') if request.xhr?
  end

  private
  def photo_params
    params.require(:photo).permit(:image, :title)
  end
end
