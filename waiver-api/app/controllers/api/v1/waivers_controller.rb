module Api
  module V1
    class WaiversController < ApplicationController
      def create
        waiver = Waiver.new(waiver_params)
        waiver.ip_address = request.remote_ip
        waiver.user_agent = request.user_agent

        if waiver.save
          SendWaiverJob.perform_later(waiver.id)
          render json: {
            id:       waiver.id,
            status:   waiver.status,
            view_url: view_url_for(waiver)
          }, status: :created
        else
          render json: { errors: waiver.errors.full_messages }, status: :unprocessable_entity
        end
      end

      def view
        waiver = Waiver.find_by(view_token: params[:token])
        return render json: { error: "Not found" }, status: :not_found unless waiver

        if waiver.token_expired?
          return render json: { expired: true, token: waiver.view_token }, status: :gone
        end

        render json: waiver_view_json(waiver)
      end

      def resend
        waiver = Waiver.find_by(view_token: params[:token])
        return render json: { error: "Not found" }, status: :not_found unless waiver

        submitted_email = params[:email].to_s.strip.downcase
        known_emails    = [waiver.signee_email, waiver.guardian_email]
                          .compact.map { |e| e.downcase.strip }

        unless known_emails.include?(submitted_email)
          return render json: { error: "Email does not match our records" },
                        status: :unprocessable_entity
        end

        waiver.refresh_view_token!
        SendWaiverJob.perform_later(waiver.id)

        render json: { message: "Email sent. Check your inbox for a new link." }
      end

      private

      def waiver_params
        params.require(:waiver).permit(
          :first_name, :last_name, :date_of_birth, :signed_date, :signature_data, :signee_email,
          :guardian_first_name, :guardian_last_name, :guardian_date_of_birth,
          :guardian_signed_date, :guardian_signature_data, :guardian_email
        )
      end

      def view_url_for(waiver)
        base = ENV.fetch("APP_BASE_URL", "http://localhost:5173").chomp("/")
        "#{base}/waiver/#{waiver.view_token}"
      end

      def waiver_view_json(waiver)
        {
          id:              waiver.id,
          first_name:      waiver.first_name,
          last_name:       waiver.last_name,
          date_of_birth:   waiver.date_of_birth,
          signed_date:     waiver.signed_date,
          signature_data:  waiver.signature_data,
          is_minor:        waiver.is_minor,
          guardian_first_name:      waiver.guardian_first_name,
          guardian_last_name:       waiver.guardian_last_name,
          guardian_date_of_birth:   waiver.guardian_date_of_birth,
          guardian_signed_date:     waiver.guardian_signed_date,
          guardian_signature_data:  waiver.guardian_signature_data,
          created_at: waiver.created_at
        }
      end
    end
  end
end
