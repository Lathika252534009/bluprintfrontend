import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Camera } from 'lucide-react';
import {
  Avatar,
  Button,
  Card,
  CardContent,
  CardFooter,
  Input,
  PageHeader,
  Skeleton,
  Textarea,
} from '../../components';
import { useAuth, useToast } from '../../hooks';
import { getApiErrorMessage, profileService } from '../../services';
import { resolveAvatarUrl } from '../../utils';

export function EditProfilePage() {
  const navigate = useNavigate();
  const { userId, setProfile } = useAuth();
  const toast = useToast();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [institution, setInstitution] = useState('');
  const [classDepartment, setClassDepartment] = useState('');
  const [academicYear, setAcademicYear] = useState('');
  const [bio, setBio] = useState('');

  // Preserved so PUT /api/profile.php never overwrites existing avatar_path with NULL
  const [existingAvatarPath, setExistingAvatarPath] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!userId) return;
      setLoading(true);
      try {
        const data = await profileService.getProfile(userId);
        if (!active) return;
        setUsername(data.username || '');
        setEmail(data.email || '');
        setPhone(data.phone || '');
        setInstitution(data.institution || '');
        setClassDepartment(data.class_department || '');
        setAcademicYear(data.academic_year || '');
        setBio(data.bio || '');
        setExistingAvatarPath(data.avatar_path ?? null);
      } catch (err) {
        if (active) toast.error(getApiErrorMessage(err), 'Failed to load profile');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [userId, toast]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.warning('Please select a valid image file (JPG, PNG, WebP).');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.warning('Image must be smaller than 5 MB.');
      return;
    }
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!userId) return;

    if (!username.trim() || !email.trim()) {
      toast.warning('Username and email are required.');
      return;
    }

    setSaving(true);
    try {
      let avatarPath = existingAvatarPath;

      if (selectedFile) {
        const uploaded = await profileService.uploadProfileImage(
          selectedFile,
          userId,
          (percent) => setUploadProgress(percent)
        );
        avatarPath = uploaded.filePath || existingAvatarPath;
      }

      await profileService.updateProfile(
        {
          username: username.trim(),
          email: email.trim(),
          phone: phone.trim(),
          institution: institution.trim(),
          class_department: classDepartment.trim(),
          academic_year: academicYear.trim(),
          bio: bio.trim(),
          avatar_path: avatarPath,
          preferences: {},
        },
        userId
      );

      const fresh = await profileService.getProfile(userId);
      setProfile(fresh);
      toast.success('Profile updated successfully.', 'Saved');
      navigate('/profile');
    } catch (err) {
      toast.error(getApiErrorMessage(err), 'Update Failed');
    } finally {
      setSaving(false);
      setUploadProgress(null);
    }
  }

  const displayAvatar = previewUrl ?? resolveAvatarUrl(existingAvatarPath, true);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        eyebrow="Account"
        title="Edit Profile"
        description="Update your student details and profile photo."
        actions={
          <Link to="/profile">
            <Button variant="secondary" size="sm" leftIcon={<ArrowLeft className="h-4 w-4" />}>
              Back to Profile
            </Button>
          </Link>
        }
      />

      <Card padding="lg">
        {loading ? (
          <div className="space-y-4">
            <Skeleton className="h-20 w-20 rounded-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            {/* Avatar Picker */}
            <div className="flex flex-col items-start gap-4 border-b border-line pb-6 sm:flex-row sm:items-center dark:border-line-dark">
              <div className="relative">
                <Avatar src={displayAvatar} name={username} size="xl" />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-full border-2 border-surface bg-brand-600 text-white shadow-sm transition-transform hover:scale-105 hover:bg-brand-700 dark:border-surface-dark"
                  aria-label="Choose profile photo"
                >
                  <Camera className="h-4 w-4" />
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-bold text-ink dark:text-ink-dark">Profile Photo</p>
                <p className="text-xs text-ink-muted dark:text-ink-dark-muted">
                  JPG, PNG, or WebP up to 5 MB. Leaving this unchanged preserves your current photo.
                </p>
                {selectedFile && (
                  <p className="text-xs font-semibold text-brand-600 dark:text-brand-400">
                    Selected: {selectedFile.name}
                    {uploadProgress !== null ? ` (${uploadProgress}%)` : ''}
                  </p>
                )}
              </div>
            </div>

            <CardContent className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Full Name / Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
              <Input
                label="Email Address"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <Input
                label="Phone Number"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
              <Input
                label="Institution"
                value={institution}
                onChange={(e) => setInstitution(e.target.value)}
              />
              <Input
                label="Class / Department"
                value={classDepartment}
                onChange={(e) => setClassDepartment(e.target.value)}
              />
              <Input
                label="Academic Year"
                value={academicYear}
                onChange={(e) => setAcademicYear(e.target.value)}
              />
              <div className="sm:col-span-2">
                <Textarea
                  label="Bio"
                  rows={3}
                  placeholder="Write a short bio about your studies..."
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                />
              </div>
            </CardContent>

            <CardFooter>
              <Link to="/profile">
                <Button variant="secondary" disabled={saving}>
                  Cancel
                </Button>
              </Link>
              <Button type="submit" loading={saving}>
                Save Changes
              </Button>
            </CardFooter>
          </form>
        )}
      </Card>
    </div>
  );
}
