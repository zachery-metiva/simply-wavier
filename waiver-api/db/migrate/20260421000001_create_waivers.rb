class CreateWaivers < ActiveRecord::Migration[7.2]
  def change
    create_table :waivers do |t|
      # Signee
      t.string   :first_name,             null: false
      t.string   :last_name,              null: false
      t.date     :date_of_birth,          null: false
      t.date     :signed_date,            null: false
      t.text     :signature_data,         null: false
      t.string   :signee_email,           null: false

      # Guardian (required when signee is under 18)
      t.boolean  :is_minor,               null: false, default: false
      t.string   :guardian_first_name
      t.string   :guardian_last_name
      t.date     :guardian_date_of_birth
      t.date     :guardian_signed_date
      t.text     :guardian_signature_data
      t.string   :guardian_email

      # View link token
      t.string   :view_token,             null: false
      t.datetime :view_token_expires_at,  null: false

      # Metadata
      t.string   :ip_address
      t.string   :user_agent
      t.string   :status,                 null: false, default: "pending"

      t.timestamps
    end

    add_index :waivers, :view_token, unique: true
    add_index :waivers, :status
    add_index :waivers, :created_at
  end
end
