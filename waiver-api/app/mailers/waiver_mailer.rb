class WaiverMailer < ApplicationMailer
  def waiver_confirmation(waiver, pdf_document)
    @waiver   = waiver
    @view_url = view_url_for(waiver)

    recipients = waiver.recipient_emails
    return if recipients.empty?

    pdf_binary = pdf_document.render

    attachments["signed_waiver_#{waiver.id}.pdf"] = {
      mime_type: "application/pdf",
      content:   pdf_binary
    }

    mail(
      to:      recipients,
      subject: "Your Signed Waiver — #{waiver.signed_date.strftime("%B %d, %Y")}"
    )
  end

  private

  def view_url_for(waiver)
    base = ENV.fetch("APP_BASE_URL", "http://localhost:5173").chomp("/")
    "#{base}/waiver/#{waiver.view_token}"
  end
end
