Rails.application.routes.draw do
  get "/health", to: proc { [200, { "Content-Type" => "application/json" }, ['{"status":"ok"}']] }

  namespace :api do
    namespace :v1 do
      resources :waivers, only: [:create], param: :token do
        member do
          get  :view
          post :resend
        end
      end

      namespace :admin do
        resources :waivers, only: [:index, :show]
      end
    end
  end
end
