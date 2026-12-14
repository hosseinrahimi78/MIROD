import { AvatarPicker } from "../Auth/AvatarPicker";
import { TextField } from "../Auth/Fields";
import { icons } from "../../assets/icons";
import { ProfileSection } from "./ProfileSection";

/*
  nameField: the object returned by useField (editable name)
  phone: shown but not editable (it's the user's login)
*/
export function AccountInfoCard({ photo, onPhotoChange, nameField, phone, onLogout }) {
    return (
        <ProfileSection icon={icons.userGray} title="اطلاعات حساب کاربری">
            <div className="mt-4 flex items-start gap-4">
                <div className="flex min-w-0 flex-1 flex-col gap-3">
                    <TextField
                        label="نام و نام‌خانوادگی"
                        placeholder="نام و نام خانوادگی"
                        error={nameField.error}
                        valid={nameField.valid}
                        {...nameField.props}
                    />
                    <TextField label="شماره موبایل" dir="ltr" readOnly value={phone} />
                </div>
                <AvatarPicker
                    photo={photo}
                    onChange={onPhotoChange}
                    label="تغییر عکس"
                    size="h-24 w-24 md:h-32 md:w-32"
                />
            </div>
            <button type="button" className="auth-btn-outline mt-4" onClick={onLogout}>
                خروج از حساب کاربری
            </button>
        </ProfileSection>
    );
}
