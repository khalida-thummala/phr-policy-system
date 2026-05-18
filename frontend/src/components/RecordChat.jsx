import { useState, useEffect, useRef } from "react";
import { toast } from "sonner";
import { phr } from "../services/api";
import { MessageSquare, Send, User, Clock } from "lucide-react";

const RecordChat = ({ recordId, currentUserId, currentUserName }) => {
    const [comments, setComments] = useState([]);
    const [newComment, setNewComment] = useState("");
    const [loading, setLoading] = useState(false);
    const [sending, setSending] = useState(false);
    const chatEndRef = useRef(null);

    useEffect(() => {
        if (recordId) fetchComments();
    }, [recordId]);

    useEffect(() => {
        scrollToBottom();
    }, [comments]);

    const scrollToBottom = () => {
        chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    const fetchComments = async () => {
        setLoading(true);
        try {
            const res = await phr.getComments(recordId);
            setComments(res.comments || []);
        } catch (err) {
            toast.error("Could not load discussion history");
        } finally {
            setLoading(false);
        }
    };

    const handleSend = async (e) => {
        e.preventDefault();
        if (!newComment.trim()) return;

        setSending(true);
        try {
            await phr.addComment(recordId, newComment);
            setNewComment("");
            fetchComments();
        } catch (err) {
            toast.error("Failed to post message");
        } finally {
            setSending(false);
        }
    };

    return (
        <div className="record-chat-container">
            <div className="chat-header">
                <MessageSquare size={16} color="var(--primary)" />
                <h4>Security Discussion Node</h4>
            </div>

            <div className="chat-messages">
                {loading ? (
                    <div style={{ textAlign: 'center', padding: '1rem' }}><span className="loader" /></div>
                ) : comments.length === 0 ? (
                    <div className="empty-chat">
                        <p>No discussion points recorded yet.</p>
                    </div>
                ) : (
                    comments.map((c, idx) => (
                        <div key={idx} className={`message-bubble ${c.user_id === currentUserId ? 'own' : ''}`}>
                            <div className="message-meta">
                                <span className="author">{c.user_name} ({c.user_role})</span>
                                <span className="time"><Clock size={10} /> {new Date(c.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                            </div>
                            <div className="message-text">{c.comment}</div>
                        </div>
                    ))
                )}
                <div ref={chatEndRef} />
            </div>

            <form className="chat-input-area" onSubmit={handleSend}>
                <input
                    type="text"
                    placeholder="Type a clinical note or question..."
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                />
                <button type="submit" disabled={sending || !newComment.trim()}>
                    {sending ? <span className="loader" style={{ width: 14, height: 14 }} /> : <Send size={16} />}
                </button>
            </form>
        </div>
    );
};

export default RecordChat;
