class Waiver < ApplicationRecord
  EMAIL_REGEX = URI::MailTo::EMAIL_REGEXP

  before_validation :set_is_minor
  before_create     :generate_view_token

  validates :first_name, :last_name, :date_of_birth, :signed_date, :signature_data, presence: true
  validates :signee_email, presence: true, format: { with: EMAIL_REGEX }

  validate :date_of_birth_not_in_future
  validate :date_of_birth_reasonable

  with_options if: :is_minor? do
    validates :guardian_first_name, :guardian_last_name, :guardian_email,
              :guardian_date_of_birth, :guardian_signed_date, :guardian_signature_data, presence: true
    validate :guardian_must_be_adult
  end

  validates :guardian_email, format: { with: EMAIL_REGEX }, allow_blank: true
  validates :view_token, presence: true, uniqueness: true
  validates :status, inclusion: { in: %w[pending emailed failed] }

  def age
    calculate_age(date_of_birth)
  end

  def guardian_age
    guardian_date_of_birth ? calculate_age(guardian_date_of_birth) : nil
  end

  def token_expired?
    view_token_expires_at < Time.current
  end

  def refresh_view_token!
    update!(
      view_token:            SecureRandom.urlsafe_base64(32),
      view_token_expires_at: 7.days.from_now
    )
  end

  def recipient_emails
    if is_minor?
      [guardian_email, signee_email].compact.reject(&:blank?)
    else
      [signee_email].compact.reject(&:blank?)
    end
  end

  private

  def calculate_age(dob)
    today = Date.today
    age = today.year - dob.year
    age -= 1 if today < dob + age.years
    age
  end

  def set_is_minor
    self.is_minor = date_of_birth.present? && calculate_age(date_of_birth) < 18
  end

  def generate_view_token
    self.view_token            = SecureRandom.urlsafe_base64(32)
    self.view_token_expires_at = 7.days.from_now
  end

  def date_of_birth_not_in_future
    return unless date_of_birth.present?
    errors.add(:date_of_birth, "cannot be in the future") if date_of_birth > Date.today
  end

  def date_of_birth_reasonable
    return unless date_of_birth.present?
    errors.add(:date_of_birth, "is not a valid date") if calculate_age(date_of_birth) > 119
  end

  def guardian_must_be_adult
    return unless guardian_date_of_birth.present?
    if calculate_age(guardian_date_of_birth) < 18
      errors.add(:guardian_date_of_birth, "guardian must be 18 or older")
    end
  end
end
