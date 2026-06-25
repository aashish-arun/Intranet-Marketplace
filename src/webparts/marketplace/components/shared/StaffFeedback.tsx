import * as React from "react";

export type StaffFeedbackTone = "success" | "error" | "warning" | "info";

export interface IStaffFeedbackMessage {
  tone: StaffFeedbackTone;
  title: string;
  message?: string;
}

export interface IStaffFeedbackProps {
  feedback: IStaffFeedbackMessage | null;
  onClose: () => void;
}

const styles: Record<string, React.CSSProperties> = {
  overlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(17,24,39,0.38)",
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "center",
    padding: "24px 16px",
    zIndex: 3000,
    boxSizing: "border-box"
  },
  card: {
    width: "100%",
    maxWidth: 520,
    borderRadius: 16,
    background: "#ffffff",
    boxShadow: "0 20px 50px rgba(0,0,0,0.18)",
    border: "1px solid #e5e7eb",
    overflow: "hidden"
  },
  body: {
    padding: 18,
    display: "flex",
    gap: 12,
    alignItems: "flex-start"
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 999,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 18,
    fontWeight: 800,
    flexShrink: 0
  },
  textWrap: {
    flex: 1,
    minWidth: 0
  },
  title: {
    margin: 0,
    fontSize: 16,
    fontWeight: 700,
    color: "#111827"
  },
  message: {
    margin: "6px 0 0 0",
    fontSize: 14,
    lineHeight: 1.6,
    color: "#4b5563",
    whiteSpace: "pre-wrap",
    wordBreak: "break-word"
  },
  footer: {
    padding: "0 18px 18px 18px",
    display: "flex",
    justifyContent: "flex-end"
  },
  button: {
    border: "1px solid #d1d5db",
    background: "#111827",
    color: "#ffffff",
    borderRadius: 999,
    padding: "10px 14px",
    fontSize: 14,
    fontWeight: 600,
    cursor: "pointer"
  }
};

const getToneStyles = (
  tone: StaffFeedbackTone
): { icon: string; iconStyle: React.CSSProperties } => {
  if (tone === "success") {
    return {
      icon: "✓",
      iconStyle: {
        background: "#ecfdf5",
        color: "#166534",
        border: "1px solid #86efac"
      }
    };
  }

  if (tone === "error") {
    return {
      icon: "!",
      iconStyle: {
        background: "#fef2f2",
        color: "#b91c1c",
        border: "1px solid #fca5a5"
      }
    };
  }

  if (tone === "warning") {
    return {
      icon: "!",
      iconStyle: {
        background: "#fff7ed",
        color: "#c2410c",
        border: "1px solid #fdba74"
      }
    };
  }

  return {
    icon: "i",
    iconStyle: {
      background: "#eff6ff",
      color: "#1d4ed8",
      border: "1px solid #93c5fd"
    }
  };
};

const StaffFeedback: React.FC<IStaffFeedbackProps> = ({
  feedback,
  onClose
}) => {
  React.useEffect(() => {
    if (!feedback) return;

    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [feedback, onClose]);

  if (!feedback) {
    return null;
  }

  const toneStyles = getToneStyles(feedback.tone);

  return (
    <div style={styles.overlay} onClick={onClose}>
      <div style={styles.card} onClick={(e) => e.stopPropagation()}>
        <div style={styles.body}>
          <div style={{ ...styles.iconWrap, ...toneStyles.iconStyle }}>
            {toneStyles.icon}
          </div>

          <div style={styles.textWrap}>
            <h3 style={styles.title}>{feedback.title}</h3>

            {!!feedback.message && (
              <p style={styles.message}>{feedback.message}</p>
            )}
          </div>
        </div>

        <div style={styles.footer}>
          <button type="button" style={styles.button} onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default StaffFeedback;