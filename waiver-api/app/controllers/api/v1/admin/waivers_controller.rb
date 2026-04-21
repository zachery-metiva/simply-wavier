module Api
  module V1
    module Admin
      class WaiversController < ApplicationController
        before_action :admin_only

        PER_PAGE = 25

        def index
          waivers = Waiver.order(created_at: :desc)
          waivers = waivers.where("created_at >= ?", params[:from]) if params[:from].present?
          waivers = waivers.where("created_at <= ?", params[:to])   if params[:to].present?

          page   = [params[:page].to_i, 1].max
          offset = (page - 1) * PER_PAGE
          total  = waivers.count

          records = waivers.limit(PER_PAGE).offset(offset).map do |w|
            {
              id:          w.id,
              first_name:  w.first_name,
              last_name:   w.last_name,
              age:         w.age,
              is_minor:    w.is_minor,
              signed_date: w.signed_date,
              status:      w.status,
              created_at:  w.created_at
            }
          end

          render json: {
            waivers:  records,
            total:    total,
            page:     page,
            per_page: PER_PAGE,
            pages:    (total.to_f / PER_PAGE).ceil
          }
        end

        def show
          waiver = Waiver.find(params[:id])
          render json: waiver
        rescue ActiveRecord::RecordNotFound
          render json: { error: "Not found" }, status: :not_found
        end
      end
    end
  end
end
