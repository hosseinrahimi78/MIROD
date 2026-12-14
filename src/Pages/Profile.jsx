import { useState } from "react";
import { Navigate, useNavigate } from "react-router";
import { icons } from "../assets/icons";
import { useField } from "../Components/Auth/useField";
import { clearUser, loadUser } from "../Components/Auth/userStorage";
import { validateName } from "../Components/Auth/validators";
import { AccountInfoCard } from "../Components/Profile/AccountInfoCard";
import { BodyMeasurements, emptyBody, getBodyErrors } from "../Components/Profile/BodyMeasurements";
import { SmartPhotoCard } from "../Components/Profile/SmartPhotoCard";
import { isAdminPhone } from "../Config/admin";
import "../Components/Auth/Auth.css";

export function Profile() {
    const navigate = useNavigate();
    const [avatar, setAvatar] = useState(null);
    const [fullPhoto, setFullPhoto] = useState(null);
    const [body, setBody] = useState(emptyBody);
    const [submitted, setSubmitted] = useState(false);
    const name = useField({ validate: validateName });

    // TODO: load the real user from the backend (name, photos, measurements). For now only the phone is remembered.
    const { phone = "" } = loadUser();

    const updateBody = (key, value) => setBody((current) => ({ ...current, [key]: value }));

    const handleSave = () => {
        setSubmitted(true);
        name.touch();
        if (!name.isValid || Object.keys(getBodyErrors(body)).length > 0) return;

        // TODO: send name.value, avatar?.file, fullPhoto?.file and body to the backend
        console.log({ name: name.value, avatar, fullPhoto, body });
    };

    const handleLogout = () => {
        clearUser(); // forget the user (TODO: also clear the session / token of the backend)
        navigate("/login");
    };

    // not logged in -> login page. The admin has the admin panel instead of the normal profile.
    if (!phone) return <Navigate to="/login" replace />;
    if (isAdminPhone(phone)) return <Navigate to="/admin" replace />;

    return (
        <main dir="rtl" className="profile-page">
            <header className="text-center">
                <h1 className="font-titr text-xl text-dark-brown md:text-3xl">پروفایل و اطلاعات شخصی</h1>
                <p className="mt-2 font-inter text-xs text-ashen">
                    اطلاعات خود را تکمیل کنید تا تجربه شخصی تر و دقیق تری داشته باشید.
                </p>
            </header>

            <div className="profile-grid">
                <AccountInfoCard photo={avatar} onPhotoChange={setAvatar} nameField={name} phone={phone} onLogout={handleLogout} />
                <SmartPhotoCard photo={fullPhoto} onChange={setFullPhoto} />
            </div>

            <div className="mt-4">
                <BodyMeasurements body={body} onChange={updateBody} showErrors={submitted} />
            </div>

            <button type="button" onClick={handleSave} className="auth-btn-outline mx-auto mt-6 !w-auto gap-2 px-10">
                <img src={icons.save} alt="" className="h-5 w-5" />
                ذخیره اطلاعات
            </button>
        </main>
    );
}
