class SendWaiverJob < ApplicationJob
  queue_as :default

  def perform(waiver_id)
    waiver = Waiver.find(waiver_id)
    return if waiver.recipient_emails.empty?

    pdf = WaiverPdfService.new(waiver).generate
    WaiverMailer.waiver_confirmation(waiver, pdf).deliver_now
    waiver.update!(status: "emailed")
  rescue => e
    waiver&.update!(status: "failed")
    Rails.logger.error "[SendWaiverJob] failed for waiver #{waiver_id}: #{e.class} — #{e.message}"
    raise
  end
end
