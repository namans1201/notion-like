import { useEffect, useRef, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { KeyRound } from "lucide-react";

const PASSCODE_KEY = "notecraft-passcode";
const DEFAULT_PASSCODE = "1201";

export function getPasscode(): string {
  return localStorage.getItem(PASSCODE_KEY) || DEFAULT_PASSCODE;
}

export function verifyPasscode(input: string): boolean {
  return input === getPasscode();
}

interface PasscodeSettingsProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function PasscodeSettings({ open, onOpenChange }: PasscodeSettingsProps) {
  const [currentCode, setCurrentCode] = useState("");
  const [newCode, setNewCode] = useState("");
  const [confirmCode, setConfirmCode] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const closeTimer = useRef<number | null>(null);

  useEffect(() => () => {
    if (closeTimer.current !== null) window.clearTimeout(closeTimer.current);
  }, []);

  const resetForm = () => {
    setCurrentCode("");
    setNewCode("");
    setConfirmCode("");
    setError("");
    setSuccess(false);
  };

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      if (closeTimer.current !== null) window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
      resetForm();
    }
    onOpenChange(nextOpen);
  };

  const handleSave = () => {
    setError("");
    setSuccess(false);

    if (!verifyPasscode(currentCode)) {
      setError("Current passcode is incorrect");
      return;
    }
    if (newCode.length < 4) {
      setError("Passcode must be at least 4 characters");
      return;
    }
    if (newCode !== confirmCode) {
      setError("New passcodes don't match");
      return;
    }

    try {
      localStorage.setItem(PASSCODE_KEY, newCode);
    } catch {
      setError("Unable to save the passcode in this browser");
      return;
    }
    setSuccess(true);
    setCurrentCode("");
    setNewCode("");
    setConfirmCode("");
    closeTimer.current = window.setTimeout(() => handleOpenChange(false), 800);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <KeyRound className="w-5 h-5" />
            Set Passcode
          </DialogTitle>
          <DialogDescription>
            Change the passcode used to lock and unlock notes.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3 pt-2">
          <div>
            <label htmlFor="current-passcode" className="text-sm font-medium text-foreground">Current Passcode</label>
            <input
              id="current-passcode"
              type="password"
              value={currentCode}
              onChange={(e) => setCurrentCode(e.target.value)}
              className="mt-1 w-full px-3 py-2 text-sm rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-ring"
              placeholder="Enter current passcode"
            />
          </div>
          <div>
            <label htmlFor="new-passcode" className="text-sm font-medium text-foreground">New Passcode</label>
            <input
              id="new-passcode"
              type="password"
              value={newCode}
              onChange={(e) => setNewCode(e.target.value)}
              className="mt-1 w-full px-3 py-2 text-sm rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-ring"
              placeholder="Enter new passcode"
            />
          </div>
          <div>
            <label htmlFor="confirm-passcode" className="text-sm font-medium text-foreground">Confirm New Passcode</label>
            <input
              id="confirm-passcode"
              type="password"
              value={confirmCode}
              onChange={(e) => setConfirmCode(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSave()}
              className="mt-1 w-full px-3 py-2 text-sm rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-ring"
              placeholder="Confirm new passcode"
            />
          </div>
          {error && <p className="text-sm text-destructive">{error}</p>}
          {success && <p className="text-sm text-green-600">Passcode updated!</p>}
          <button
            onClick={handleSave}
            className="w-full px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"
          >
            Save Passcode
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

interface PasscodePromptProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export function PasscodePrompt({ open, onOpenChange, onSuccess }: PasscodePromptProps) {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = () => {
    if (verifyPasscode(code)) {
      setCode("");
      setError("");
      onSuccess();
      onOpenChange(false);
    } else {
      setError("Incorrect passcode");
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) { setCode(""); setError(""); } onOpenChange(v); }}>
      <DialogContent className="sm:max-w-xs">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <KeyRound className="w-5 h-5" />
            Unlock Note
          </DialogTitle>
          <DialogDescription>
            This note is locked. Enter the passcode to view it.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3 pt-2">
          <input
            aria-label="Note passcode"
            type="password"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
            className="w-full px-3 py-2 text-sm rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-ring text-center tracking-widest text-lg"
            placeholder="••••"
            autoFocus
          />
          {error && <p className="text-sm text-destructive text-center">{error}</p>}
          <button
            onClick={handleSubmit}
            className="w-full px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"
          >
            Unlock
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
