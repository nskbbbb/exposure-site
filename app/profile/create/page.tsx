"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

const interestOptions = ["Music", "Movies", "Cricket", "Football", "Gaming", "Photography", "Travel", "Reading", "Fitness", "Food", "Coding", "Art"];

export default function CreateProfilePage() {
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [bio, setBio] = useState("");
  const [branch, setBranch] = useState("");
  const [year, setYear] = useState("");
  const [interests, setInterests] = useState<string[]>([]);
  const [photo, setPhoto] = useState("");
  const [preview, setPreview] = useState(false);

  const initials = useMemo(() => name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("") || "V", [name]);

  function toggleInterest(value: string) {
    setInterests((current) => current.includes(value) ? current.filter((item) => item !== value) : current.length < 5 ? [...current, value] : current);
  }

  function choosePhoto(file?: File) {
    if (!file) return;
    if (!file.type.startsWith("image/")) return;
    if (file.size > 5 * 1024 * 1024) {
      alert("Choose an image smaller than 5 MB.");
      return;
    }
    setPhoto(URL.createObjectURL(file));
  }

  return (
    <main className="profile-page">
      <header className="profile-top">
        <Link className="brand" href="/">vnrdates<span>.com</span></Link>
        <span className="preview-label">PROFILE SETUP PREVIEW</span>
      </header>
      <div className="profile-heading">
        <p className="eyebrow">Your space, your story</p>
        <h1>Create your <em>profile.</em></h1>
        <p>This is the first step towards meeting your campus community. Add only what you are comfortable sharing.</p>
      </div>

      <div className="profile-layout">
        <form className="profile-form" onSubmit={(event) => { event.preventDefault(); setPreview(true); }}>
          <section className="form-section">
            <div className="section-number">01</div>
            <div className="section-content">
              <h2>Make it yours</h2>
              <p className="field-hint">Your profile photo and name help people recognise you.</p>
              <div className="photo-row">
                <div className="avatar-upload">{photo ? <img src={photo} alt="Your profile preview" /> : <span>{initials}</span>}</div>
                <label className="upload-button">Add profile photo<input type="file" accept="image/*" onChange={(event) => choosePhoto(event.target.files?.[0])} /></label>
                <small>Optional · JPG or PNG · up to 5 MB</small>
              </div>
              <label className="field-label">Display name<input value={name} onChange={(e) => setName(e.target.value)} placeholder="What should people call you?" maxLength={40} required /></label>
              <label className="field-label">Username<div className="username-input"><span>@</span><input value={username} onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9._]/g, ""))} placeholder="yourname" maxLength={24} /></div></label>
              <label className="field-label">Bio<textarea value={bio} onChange={(e) => setBio(e.target.value)} placeholder="A little about you, your interests, or what makes you smile..." maxLength={160} rows={3} /><small className="counter">{bio.length}/160</small></label>
            </div>
          </section>

          <section className="form-section">
            <div className="section-number">02</div>
            <div className="section-content">
              <h2>Campus details</h2>
              <p className="field-hint">These details help classmates find people from their campus circles.</p>
              <label className="field-label">Branch / department<input value={branch} onChange={(e) => setBranch(e.target.value)} placeholder="e.g. Computer Science" maxLength={60} /></label>
              <label className="field-label">Study year<select value={year} onChange={(e) => setYear(e.target.value)}><option value="">Choose your year</option><option>1st year</option><option>2nd year</option><option>3rd year</option><option>4th year</option><option>Alumni</option></select></label>
            </div>
          </section>

          <section className="form-section">
            <div className="section-number">03</div>
            <div className="section-content">
              <h2>Your interests</h2>
              <p className="field-hint">Pick up to five things you enjoy. You can change these later.</p>
              <div className="interest-grid">{interestOptions.map((item) => <button type="button" key={item} className={interests.includes(item) ? "interest selected" : "interest"} onClick={() => toggleInterest(item)}>{interests.includes(item) ? "✓ " : "+ "}{item}</button>)}</div>
              <p className="field-hint">{interests.length}/5 selected</p>
            </div>
          </section>

          <div className="dating-note"><span>💗</span><div><strong>Friendship first. Dating is optional.</strong><p>Dating profiles and discovery will only be available to verified adults aged 18+. This preview does not collect your date of birth or activate dating access.</p></div></div>
          <button className="profile-submit" type="submit">Preview my profile →</button>
          <p className="draft-note">Preview only — nothing is uploaded or saved to a database yet.</p>
        </form>

        <aside className="profile-preview">
          <div className="preview-card">
            <div className="preview-cover"></div>
            <div className="preview-avatar">{photo ? <img src={photo} alt="" /> : initials}</div>
            <div className="preview-details">
              <h2>{name || "Your name"}</h2>
              <p className="preview-username">@{username || "username"}</p>
              <p className="preview-bio">{bio || "Your bio will appear here. Tell people a little about yourself."}</p>
              {(branch || year) && <p className="preview-campus">🎓 {[branch, year].filter(Boolean).join(" · ")}</p>}
              <div className="preview-interests">{interests.map((item) => <span key={item}>{item}</span>)}</div>
              <div className="preview-divider"></div>
              <div className="preview-community">🫶 <span>Here to meet people and make connections</span></div>
            </div>
          </div>
          <p className="preview-caption">Your profile preview</p>
          {preview && <div className="preview-success" role="status">Looking good! This is a local preview. Account creation and secure profile saving are not enabled yet.</div>}
        </aside>
      </div>
      <footer className="profile-footer"><Link href="/signup">← Back to sign up</Link><span>vnrdates.com · Your campus community</span></footer>

      <style jsx>{`
        .profile-page{max-width:1120px;width:calc(100% - 40px);margin:0 auto;padding:24px 0 40px;color:#25213b}
        .profile-top{display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #f0e5e2;padding-bottom:18px}
        .preview-label{font-size:.7rem;letter-spacing:1.4px;font-weight:800;color:#bd5875;background:#fff0f3;padding:9px 12px;border-radius:99px}
        .profile-heading{padding:42px 0 26px;max-width:650px}.profile-heading h1{font:800 clamp(2.7rem,6vw,4.3rem)/1.05 Manrope,sans-serif;letter-spacing:-3px;margin:10px 0}.profile-heading h1 em{color:#ef6f91;font-style:normal}.profile-heading>p:last-child{color:#716d80;line-height:1.7}
        .profile-layout{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(280px,.75fr);gap:34px;align-items:start}
        .profile-form{background:#fff;border:1px solid #f0e5e2;border-radius:24px;padding:26px}
        .form-section{display:grid;grid-template-columns:38px 1fr;gap:14px;padding:12px 0 28px;border-bottom:1px solid #f2e9e7;margin-bottom:24px}
        .section-number{width:34px;height:34px;border-radius:50%;background:#fff0f3;color:#bd5875;display:grid;place-items:center;font-size:.76rem;font-weight:800}
        .section-content h2{font:800 1.2rem Manrope,sans-serif;margin:4px 0 5px}.field-hint{color:#817b8a;font-size:.86rem;line-height:1.55;margin:0 0 18px}
        .photo-row{display:flex;align-items:center;gap:13px;flex-wrap:wrap;margin:18px 0 22px}.avatar-upload,.preview-avatar{width:76px;height:76px;border-radius:50%;background:linear-gradient(135deg,#ffdce5,#ffe9d7);display:grid;place-items:center;color:#b74f70;font:800 1.6rem Manrope;overflow:hidden}.avatar-upload img,.preview-avatar img{width:100%;height:100%;object-fit:cover}.upload-button{background:#fff0f3;color:#a94766;padding:10px 14px;border-radius:12px;font-weight:700;font-size:.83rem;cursor:pointer}.upload-button input{display:none}.photo-row small{font-size:.72rem;color:#8c8793}
        .field-label{display:grid;gap:8px;font-size:.85rem;font-weight:700;margin:16px 0;color:#393449}.field-label input,.field-label textarea,.field-label select{width:100%;border:1px solid #e9e1e4;border-radius:12px;padding:12px 13px;background:#fff;color:#25213b;outline:none;font:500 .92rem 'DM Sans',sans-serif}.field-label input:focus,.field-label textarea:focus,.field-label select:focus{border-color:#ef8ca5;box-shadow:0 0 0 3px #ef6f911c}.field-label textarea{resize:vertical}.username-input{display:flex;align-items:center;border:1px solid #e9e1e4;border-radius:12px;padding-left:13px;color:#bd5875}.username-input input{border:0;box-shadow:none!important}.counter{text-align:right;color:#918b98;font-weight:400}
        .interest-grid{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0}.interest{border:1px solid #e9e1e4;background:#fff;border-radius:99px;padding:9px 12px;color:#625b6d;font-size:.82rem;cursor:pointer}.interest.selected{background:#fff0f3;border-color:#f3b7c6;color:#a94766;font-weight:700}
        .dating-note{display:flex;gap:12px;background:#fff7ef;border:1px solid #f5e7d7;border-radius:15px;padding:15px;color:#735b4c;font-size:.86rem;line-height:1.55}.dating-note>span{font-size:1.3rem}.dating-note p{margin:4px 0 0}.profile-submit{width:100%;border:0;background:#ef6f91;color:#fff;border-radius:14px;padding:15px;font-weight:800;margin-top:20px;cursor:pointer}.draft-note{text-align:center;font-size:.75rem;color:#928b97;margin:10px 0 0}
        .profile-preview{position:sticky;top:24px}.preview-card{background:#fff;border:1px solid #f0e5e2;border-radius:22px;overflow:hidden;box-shadow:0 16px 50px #7a4b560d}.preview-cover{height:112px;background:linear-gradient(125deg,#ffdce5,#ffe9d7 55%,#e9e1ff)}.preview-avatar{width:88px;height:88px;border:5px solid #fff;margin:-44px 0 0 22px;position:relative}.preview-details{padding:10px 22px 24px}.preview-details h2{font:800 1.35rem Manrope;margin:4px 0}.preview-username{color:#928b97;font-size:.84rem;margin:0 0 14px}.preview-bio{white-space:pre-wrap;line-height:1.6;color:#625b6d;font-size:.9rem}.preview-campus{font-size:.82rem;color:#716d80}.preview-interests{display:flex;flex-wrap:wrap;gap:7px;margin:16px 0}.preview-interests span{background:#f7f1ff;color:#7051a2;padding:6px 9px;border-radius:99px;font-size:.72rem;font-weight:700}.preview-divider{height:1px;background:#f0e5e2;margin:18px 0}.preview-community{display:flex;gap:8px;align-items:center;color:#bd5875;font-size:.83rem;font-weight:700}.preview-caption{text-align:center;color:#928b97;font-size:.8rem}.preview-success{background:#eff9f1;border:1px solid #ccebd2;color:#356c42;border-radius:13px;padding:13px;font-size:.82rem;line-height:1.5}
        .profile-footer{border-top:1px solid #f0e5e2;margin-top:40px;padding-top:20px;display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;color:#8c8793;font-size:.82rem}.profile-footer a{color:#bd5875;font-weight:700}
        @media(max-width:800px){.profile-layout{grid-template-columns:1fr}.profile-preview{position:static;grid-row:1}.profile-heading{padding-top:30px}.profile-form{padding:19px}}
      `}</style>
    </main>
  );
}
