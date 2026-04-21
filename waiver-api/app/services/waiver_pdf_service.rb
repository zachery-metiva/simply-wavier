require "prawn"
require "base64"

class WaiverPdfService
  SIGNATURE_FIT = [300, 120].freeze

  WAIVER_BODY = <<~TEXT.freeze
    RELEASE AND WAIVER OF LIABILITY

    By signing this waiver, the undersigned acknowledges and agrees to the
    following terms and conditions set forth by the organization. The signee
    releases the organization, its officers, directors, employees, volunteers,
    and agents from any and all liability, claims, demands, actions, or causes
    of action arising out of or related to any loss, damage, or injury that may
    be sustained by the participant while participating in activities.

    The signee further agrees to indemnify and hold harmless the organization
    and its representatives from any loss, liability, damage, or costs,
    including court costs and attorney fees, that may be incurred as a result
    of participation.

    The signee certifies that they have read this document and understand its
    contents, and that this waiver is executed voluntarily and with full
    knowledge of its significance.
  TEXT

  def initialize(waiver)
    @waiver = waiver
  end

  def generate
    pdf = Prawn::Document.new(page_size: "LETTER", margin: [50, 60, 60, 60])

    header(pdf)
    body_text(pdf)
    signee_section(pdf)
    guardian_section(pdf) if @waiver.is_minor?
    footer(pdf)

    pdf
  end

  private

  def header(pdf)
    pdf.font_size(24) { pdf.text "Simply Waiver", style: :bold }
    pdf.move_down 4
    pdf.font_size(11) { pdf.text "Signed: #{@waiver.signed_date.strftime("%B %d, %Y")}", color: "555555" }
    pdf.move_down 6
    pdf.stroke_horizontal_rule
    pdf.move_down 16
  end

  def body_text(pdf)
    pdf.font_size(11) { pdf.text WAIVER_BODY, leading: 4 }
    pdf.move_down 20
  end

  def signee_section(pdf)
    section_heading(pdf, "Signee Information")
    field(pdf, "Name",          "#{@waiver.first_name} #{@waiver.last_name}")
    field(pdf, "Date of birth", "#{@waiver.date_of_birth.strftime("%B %d, %Y")} (age #{@waiver.age})")
    field(pdf, "Date signed",   @waiver.signed_date.strftime("%B %d, %Y"))
    field(pdf, "Email",         @waiver.signee_email) if @waiver.signee_email.present?
    pdf.move_down 10
    pdf.font_size(10) { pdf.text "Signature:", style: :bold }
    pdf.move_down 4
    embed_signature(pdf, @waiver.signature_data)
    pdf.move_down 20
  end

  def guardian_section(pdf)
    pdf.stroke_horizontal_rule
    pdf.move_down 10
    section_heading(pdf, "Guardian / Parent Information")
    field(pdf, "Name",          "#{@waiver.guardian_first_name} #{@waiver.guardian_last_name}")
    field(pdf, "Date of birth", "#{@waiver.guardian_date_of_birth.strftime("%B %d, %Y")} (age #{@waiver.guardian_age})")
    field(pdf, "Date signed",   @waiver.guardian_signed_date.strftime("%B %d, %Y"))
    field(pdf, "Email",         @waiver.guardian_email)
    pdf.move_down 10
    pdf.font_size(10) { pdf.text "Guardian Signature:", style: :bold }
    pdf.move_down 4
    embed_signature(pdf, @waiver.guardian_signature_data)
  end

  def footer(pdf)
    pdf.number_pages "<page> of <total>",
                     at:     [pdf.bounds.left, -30],
                     width:  pdf.bounds.width,
                     align:  :center,
                     size:   8,
                     color:  "888888"
  end

  def section_heading(pdf, title)
    pdf.font_size(13) { pdf.text title, style: :bold }
    pdf.move_down 8
  end

  def field(pdf, label, value)
    pdf.font_size(11) do
      pdf.text "<b>#{label}:</b>  #{value}", inline_format: true
    end
    pdf.move_down 4
  end

  def embed_signature(pdf, data_uri)
    return unless data_uri.present?

    base64_str = data_uri.sub(/\Adata:image\/[^;]+;base64,/, "")
    img_bytes  = Base64.decode64(base64_str)
    io         = StringIO.new(img_bytes)
    pdf.image io, fit: SIGNATURE_FIT
  rescue => e
    pdf.font_size(9) do
      pdf.text "[Signature could not be rendered: #{e.message}]", color: "cc0000"
    end
  end
end
