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
    @photo=Photo.find(params[:id])
    if current_user.id == @photo.user_id
      @photo.destroy
      flash[:notice] = "Photo deleted successfully"
    else
      flash[:notice] = "Could not delete this photo"
    end
    redirect_to :back
  end

  def show
  @photo = Photo.find(params[:id])
  @comments = @photo.comments.order(created_at: :desc).limit(5)
  render(partial: 'comments_popup') if request.xhr?
  end

  private
  def photo_params
    params.require(:photo).permit(:image, :title)
  end
end
