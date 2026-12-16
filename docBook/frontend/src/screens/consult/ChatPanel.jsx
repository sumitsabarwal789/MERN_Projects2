import { useEffect, useRef, useState } from "react";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Card } from "@astryxdesign/core/Card";
import { Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { IconButton } from "@astryxdesign/core/IconButton";
import { Icon } from "@astryxdesign/core/Icon";
import { TextInput } from "@astryxdesign/core/TextInput";
import { TextArea } from "@astryxdesign/core/TextArea";
import { TabList, Tab } from "@astryxdesign/core/TabList";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Download, FileText, MessageSquare, Send, X } from "lucide-react";
import { downloadText } from "./helpers";

const time = (at) => new Date(at).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });

function Message({ message, isMine, code }) {
  if (message.kind === "note") {
    return (
      <Card padding={4} className="border border-border bg-accent-muted">
        <VStack gap={2}>
          <HStack justify="between" align="center">
            <HStack gap={1.5} align="center">
              <Icon icon={FileText} size="sm" color="accent" />
              <Text type="label" weight="semibold">
                Doctor&apos;s note
              </Text>
            </HStack>
            <Text type="supporting" color="secondary">
              {time(message.at)}
            </Text>
          </HStack>
          <Text className="whitespace-pre-wrap">{message.text}</Text>
          <HStack>
            <Button
              label="Download"
              size="sm"
              variant="ghost"
              icon={<Icon icon={Download} />}
              onClick={() => downloadText(`docbook-note-${code}.txt`, message.text)}
            />
          </HStack>
        </VStack>
      </Card>
    );
  }
  return (
    <VStack gap={0.5} hAlign={isMine ? "end" : "start"}>
      <VStack
        padding={3}
        className={`max-w-72 rounded-lg ${isMine ? "bg-accent-bg text-on-accent" : "bg-muted"}`}
      >
        <Text color="inherit" className="whitespace-pre-wrap break-words">
          {message.text}
        </Text>
      </VStack>
      <Text type="supporting" color="secondary">
        {isMine ? "You" : message.role === "doctor" ? "Doctor" : "Patient"} · {time(message.at)}
      </Text>
    </VStack>
  );
}

function ChatTab({ messages, role, code, onSend, isInRoom }) {
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages.length]);

  const submit = async (e) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text || sending) return;
    setSending(true);
    const ok = await onSend(text, "text");
    setSending(false);
    setFailed(!ok);
    if (ok) setDraft("");
  };

  return (
    <VStack gap={3} className="min-h-0 flex-1">
      <VStack gap={3} className="min-h-0 flex-1 overflow-y-auto pr-1">
        {messages.length === 0 ? (
          <EmptyState
            isCompact
            icon={<Icon icon={MessageSquare} />}
            title="No messages yet"
            description="Share links, spellings of medicines or anything easier to type than say."
          />
        ) : (
          messages.map((m) => <Message key={m.id} message={m} isMine={m.role === role} code={code} />)
        )}
        <span ref={endRef} />
      </VStack>
      <form onSubmit={submit}>
        <HStack gap={2} align="end">
          <TextInput
            label="Message"
            isLabelHidden
            placeholder={isInRoom ? "Type a message…" : "Reconnecting…"}
            value={draft}
            onChange={(v) => {
              setDraft(v);
              setFailed(false);
            }}
            isDisabled={!isInRoom}
            maxLength={2000}
            status={failed ? { type: "error", message: "Not sent. Try again." } : undefined}
            width="100%"
          />
          <IconButton
            label="Send message"
            type="submit"
            variant="primary"
            icon={<Icon icon={Send} />}
            isLoading={sending}
            isDisabled={!draft.trim() || !isInRoom}
          />
        </HStack>
      </form>
    </VStack>
  );
}

// The doctor's notes. Private until shared; kept in this tab so a reload doesn't lose them.
function NotesTab({ notes, setNotes, onShare, code, isInRoom }) {
  const [state, setState] = useState("idle"); // idle | sending | sent | failed
  const share = async () => {
    setState("sending");
    const ok = await onShare(notes.trim(), "note");
    setState(ok ? "sent" : "failed");
  };
  return (
    <VStack gap={3} className="min-h-0 flex-1">
      <TextArea
        label="Consultation notes"
        description="Only you can see these until you share them. Shared notes appear in the patient's chat."
        placeholder={"Symptoms, advice, medicines and dosage, follow-up…"}
        rows={12}
        value={notes}
        onChange={(v) => {
          setNotes(v);
          if (state !== "idle") setState("idle");
        }}
        maxLength={2000}
        status={state === "failed" ? { type: "error", message: "Couldn't share. Try again." } : state === "sent" ? { type: "success", message: "Shared with the patient." } : undefined}
      />
      <HStack gap={2}>
        <Button
          label="Share with patient"
          variant="primary"
          icon={<Icon icon={Send} />}
          onClick={share}
          isLoading={state === "sending"}
          isDisabled={!notes.trim() || !isInRoom}
          width="100%"
        />
        <IconButton
          label="Download notes"
          tooltip="Download notes"
          icon={<Icon icon={Download} />}
          onClick={() => downloadText(`docbook-notes-${code}.txt`, notes)}
          isDisabled={!notes.trim()}
        />
      </HStack>
    </VStack>
  );
}

export default function ChatPanel({ messages, role, code, onSend, isInRoom, notes, setNotes, onClose }) {
  const [tab, setTab] = useState("chat");
  const isDoctor = role === "doctor";
  return (
    <Card padding={4} height="100%" className="flex min-h-0 flex-col">
      <VStack gap={3} className="min-h-0 flex-1">
        <HStack justify="between" align="center">
          {isDoctor ? (
            <TabList value={tab} onChange={setTab} size="sm">
              <Tab value="chat" label="Chat" icon={<Icon icon={MessageSquare} />} />
              <Tab value="notes" label="Notes" icon={<Icon icon={FileText} />} />
            </TabList>
          ) : (
            <Text weight="semibold">Chat</Text>
          )}
          <IconButton label="Close panel" variant="ghost" size="sm" icon={<Icon icon={X} />} onClick={onClose} />
        </HStack>
        {tab === "notes" && isDoctor ? (
          <NotesTab notes={notes} setNotes={setNotes} onShare={onSend} code={code} isInRoom={isInRoom} />
        ) : (
          <ChatTab messages={messages} role={role} code={code} onSend={onSend} isInRoom={isInRoom} />
        )}
      </VStack>
    </Card>
  );
}
