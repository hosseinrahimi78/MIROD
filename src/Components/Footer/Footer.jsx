import linkdenIcon from "../../assets/icons/social/linkedin.png";
import twitterIcon from "../../assets/icons/social/twitter.png";
import instagramIcon from "../../assets/icons/social/instagram.png";
import telegramIcon from "../../assets/icons/social/telegram.png";
import "../../General.css";
import "./Footer.css";
export function Footer() {
  return (
    <footer className="bg-dark-brown rounded-t-4xl py-4">
      <div className="footer-layout">
        <div className="footer-brand">
          <h1 className="footer-logo">MIROD</h1>
          <p className="footer-tagline">
            استایل فقط یک لباس نیست؛ <br />
            یک سبک زندگیه.
          </p>
          <div className="footer-socials">
            <div className="footer-social-icon">
              <img src={linkdenIcon} alt="LinkedIn" />
            </div>
            <div className="footer-social-icon">
              <img src={twitterIcon} alt="Twitter" />
            </div>
            <div className="footer-social-icon">
              <img src={instagramIcon} alt="Instagram" />
            </div>
            <div className="footer-social-icon">
              <img src={telegramIcon} alt="Telegram" />
            </div>
          </div>
        </div>
        <div className="footer-links-container">
          <ul className="footer-links">
            <li className="footer-links-title">پشتیبانی</li>
            <li>تماس با ما</li>
            <li>سوالات متداول</li>
            <li>قوانین و مقررات</li>
            <li>حریم خصوصی</li>
          </ul>
          <ul className="footer-links">
            <li className="footer-links-title">لینک های سریع</li>
            <li>خانه</li>
            <li>ترند ها</li>
            <li>ساخت استایل</li>
            <li>درباره ما</li>
          </ul>
        </div>
        <div className="footer-newsletter">
          <div className="footer-newsletter-text">
            <h2 className="footer-newsletter-title">
              عضویت در خبرنامه
            </h2>
            <p>
              برای دریافت جدید ترین اخبار، ایمیل خود را ثبت کنید.
            </p>
          </div>
          <div className="footer-email-form">
            <button className="footer-email-button">
              عضویت
            </button>
            <input
              type="email"
              placeholder="ایمیل شما"
              className="footer-email-input"
            />
          </div>
        </div>
      </div>
      <div className="footer-divider"></div>
      <p className="footer-copyright">
        Copyright © 2026 Watari Company. All rights reserved.
      </p>
    </footer>
  );
}
