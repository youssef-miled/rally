import React, { useState } from 'react';
import { motion } from 'motion/react';
import { RotateCcw, Save } from 'lucide-react';
import { PlayerAvatar } from '../../components/ui/PlayerAvatar';
import { useRally } from '../../context/RallyContext';
import { Player } from '../../domain/entities/User';
import {
  PlayIntensity,
  PlayingFormat,
  SkillLevel,
  SportType,
} from '../../domain/enums';

export const ProfilePage: React.FC = () => {
  const { currentPlayer, bookings, updateProfile, resetDemoData } = useRally();

  const [name, setName] = useState(currentPlayer.name);
  const [email, setEmail] = useState(currentPlayer.email);
  const [campus, setCampus] = useState(currentPlayer.campus);
  const [bio, setBio] = useState(currentPlayer.bio);
  const [skillLevel, setSkillLevel] = useState<SkillLevel>(
    currentPlayer.skillLevel,
  );
  const [intensity, setIntensity] = useState<PlayIntensity>(
    currentPlayer.intensity,
  );
  const [preferredFormat, setPreferredFormat] = useState<PlayingFormat>(
    currentPlayer.preferredFormat,
  );
  const [selectedSports, setSelectedSports] = useState<SportType[]>(
    currentPlayer.sports,
  );
  const [notificationsEnabled, setNotificationsEnabled] = useState(
    currentPlayer.notificationsEnabled,
  );
  const [publicProfile, setPublicProfile] = useState(
    currentPlayer.publicProfile,
  );

  const playerBookingsCount = bookings.filter(
    (b) => b.playerId === currentPlayer.id,
  ).length;

  const toggleSport = (sport: SportType) => {
    setSelectedSports((prev) =>
      prev.includes(sport)
        ? prev.length > 1
          ? prev.filter((s) => s !== sport)
          : prev
        : [...prev, sport],
    );
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const updated = new Player({
      id: currentPlayer.id,
      name,
      email,
      campus,
      studentId: currentPlayer.studentId,
      bio,
      age: currentPlayer.age,
      sports: selectedSports,
      sportSkillMap: currentPlayer.sportSkillMap,
      skillLevel,
      playingStyle: currentPlayer.playingStyle,
      availability: currentPlayer.availability,
      matchesPlayed: currentPlayer.matchesPlayed,
      winRate: currentPlayer.winRate,
      hoursPlayed: currentPlayer.hoursPlayed,
      rating: currentPlayer.rating,
      lookingFor: currentPlayer.lookingFor,
      preferredFormat,
      intensity,
      preferredVenueId: currentPlayer.preferredVenueId,
      genderPreference: currentPlayer.genderPreference,
      notificationsEnabled,
      publicProfile,
    });
    updateProfile(updated);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="space-y-6"
    >
      {/* Header Card */}
      <div className="rounded-2xl bg-[#181D20] border border-white/[0.08] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <PlayerAvatar
            name={currentPlayer.name}
            skillLevel={currentPlayer.skillLevel}
            size="lg"
          />
          <div>
            <h2 className="text-2xl font-display font-bold text-[#F5F7F2]">
              {currentPlayer.name}
            </h2>
            <p className="text-sm text-[#8B9498]">
              {currentPlayer.campus} · ID{' '}
              <span className="font-mono">{currentPlayer.studentId}</span>
            </p>
            <p className="mt-1 text-xs text-[#C8FF42]">
              {currentPlayer.skillLevel} · {currentPlayer.intensity} ·{' '}
              {currentPlayer.sports.join(' / ')}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={resetDemoData}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#20262A] text-xs font-medium text-[#8B9498] hover:text-[#F5F7F2] self-start sm:self-auto"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset Demo Data</span>
        </button>
      </div>

      {/* Athlete Statistics */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {[
          { label: 'Total matches', value: currentPlayer.matchesPlayed },
          { label: 'Total bookings', value: playerBookingsCount },
          { label: 'Favorite sport', value: currentPlayer.getPrimarySport() },
          { label: 'Hours played', value: `${currentPlayer.hoursPlayed}h` },
          { label: 'Match win rate', value: `${currentPlayer.winRate}%` },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl bg-[#181D20] border border-white/[0.08] p-4"
          >
            <p className="text-xs text-[#8B9498]">{stat.label}</p>
            <p className="mt-1 text-xl font-display font-bold font-mono tabular-nums text-[#F5F7F2]">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      <form
        onSubmit={handleSave}
        className="grid grid-cols-1 lg:grid-cols-12 gap-6"
      >
        {/* Personal Info */}
        <div className="lg:col-span-7 rounded-2xl bg-[#181D20] border border-white/[0.08] p-6 space-y-4">
          <h3 className="text-base font-display font-semibold text-[#F5F7F2]">
            Personal Information
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-[#8B9498] mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl bg-[#13171A] border border-white/[0.08] px-3 py-2 text-sm text-[#F5F7F2]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#8B9498] mb-1.5">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl bg-[#13171A] border border-white/[0.08] px-3 py-2 text-sm text-[#F5F7F2]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#8B9498] mb-1.5">
                Campus
              </label>
              <input
                type="text"
                value={campus}
                onChange={(e) => setCampus(e.target.value)}
                className="w-full rounded-xl bg-[#13171A] border border-white/[0.08] px-3 py-2 text-sm text-[#F5F7F2]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#8B9498] mb-1.5">
                Student ID
              </label>
              <input
                type="text"
                disabled
                value={currentPlayer.studentId}
                className="w-full rounded-xl bg-[#13171A]/60 border border-white/[0.06] px-3 py-2 text-sm font-mono text-[#8B9498]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-[#8B9498] mb-1.5">
              Athlete Bio
            </label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full rounded-xl bg-[#13171A] border border-white/[0.08] px-3 py-2 text-sm text-[#F5F7F2]"
            />
          </div>
        </div>

        {/* Sports Profile & Settings */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-2xl bg-[#181D20] border border-white/[0.08] p-6 space-y-4">
            <h3 className="text-base font-display font-semibold text-[#F5F7F2]">
              Sports Profile
            </h3>

            <div>
              <label className="block text-xs text-[#8B9498] mb-2">
                Favorite Sports
              </label>
              <div className="flex flex-wrap gap-2">
                {Object.values(SportType).map((sport) => {
                  const active = selectedSports.includes(sport);
                  return (
                    <button
                      key={sport}
                      type="button"
                      onClick={() => toggleSport(sport)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                        active
                          ? 'bg-[#C8FF42] text-[#0B0D0F] font-semibold'
                          : 'bg-[#13171A] text-[#8B9498] border border-white/[0.08]'
                      }`}
                    >
                      {sport}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs text-[#8B9498] mb-1.5">
                  Skill Level
                </label>
                <select
                  value={skillLevel}
                  onChange={(e) => setSkillLevel(e.target.value as SkillLevel)}
                  className="w-full rounded-xl bg-[#13171A] border border-white/[0.08] px-2.5 py-2 text-xs text-[#F5F7F2]"
                >
                  {Object.values(SkillLevel).map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-[#8B9498] mb-1.5">
                  Format
                </label>
                <select
                  value={preferredFormat}
                  onChange={(e) =>
                    setPreferredFormat(e.target.value as PlayingFormat)
                  }
                  className="w-full rounded-xl bg-[#13171A] border border-white/[0.08] px-2.5 py-2 text-xs text-[#F5F7F2]"
                >
                  {Object.values(PlayingFormat).map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-[#8B9498] mb-1.5">
                  Style
                </label>
                <select
                  value={intensity}
                  onChange={(e) =>
                    setIntensity(e.target.value as PlayIntensity)
                  }
                  className="w-full rounded-xl bg-[#13171A] border border-white/[0.08] px-2.5 py-2 text-xs text-[#F5F7F2]"
                >
                  {Object.values(PlayIntensity).map((i) => (
                    <option key={i} value={i}>
                      {i}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-[#181D20] border border-white/[0.08] p-6 space-y-4">
            <h3 className="text-base font-display font-semibold text-[#F5F7F2]">
              Preferences & Privacy
            </h3>

            <label className="flex items-center justify-between gap-3 cursor-pointer">
              <span className="text-xs text-[#F5F7F2]">
                Match & order notifications
              </span>
              <input
                type="checkbox"
                checked={notificationsEnabled}
                onChange={(e) => setNotificationsEnabled(e.target.checked)}
                className="accent-[#C8FF42] h-4 w-4"
              />
            </label>

            <label className="flex items-center justify-between gap-3 cursor-pointer">
              <span className="text-xs text-[#F5F7F2]">
                Visible in Find Players directory
              </span>
              <input
                type="checkbox"
                checked={publicProfile}
                onChange={(e) => setPublicProfile(e.target.checked)}
                className="accent-[#C8FF42] h-4 w-4"
              />
            </label>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#C8FF42] text-[#0B0D0F] text-xs font-semibold hover:bg-[#d6ff70]"
            >
              <Save className="h-3.5 w-3.5" />
              <span>Save Profile Changes</span>
            </button>
          </div>
        </div>
      </form>
    </motion.div>
  );
};
