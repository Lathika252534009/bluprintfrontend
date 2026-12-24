import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Send } from 'lucide-react';
import { Button, Card, CardContent, CardFooter, Input, PageHeader, Textarea } from '../../components';
import { useToast } from '../../hooks';
import { forumService, getApiErrorMessage } from '../../services';

export function NewDiscussionPage() {
  const navigate = useNavigate();
  const toast = useToast();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [errors, setErrors] = useState<{ title?: string; content?: string }>({});
  const [submitting, setSubmitting] = useState(false);

  function validate(): boolean {
    const next: { title?: string; content?: string } = {};
    if (!title.trim()) next.title = 'Discussion title is required.';
    if (!content.trim()) next.content = 'Please describe your question or topic.';
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      const res = await forumService.createForum({
        title: title.trim(),
        content: content.trim(),
      });
      toast.success('Discussion posted!', 'Published');
      if (res.forum_id) {
        navigate(`/forum/${res.forum_id}`, { replace: true });
      } else {
        navigate('/forum', { replace: true });
      }
    } catch (err) {
      toast.error(getApiErrorMessage(err), 'Failed to post discussion');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader
        eyebrow="Community Forum"
        title="New Discussion"
        description="Share a question, study strategy, or exam blueprint tip with your peers."
        actions={
          <Link to="/forum">
            <Button variant="secondary" size="sm" leftIcon={<ArrowLeft className="h-4 w-4" />}>
              Back to Forum
            </Button>
          </Link>
        }
      />

      <Card padding="lg">
        <form onSubmit={handleSubmit} noValidate>
          <CardContent className="mt-0 space-y-4">
            <Input
              label="Discussion Title"
              placeholder="e.g., How to prioritize DBMS normalization questions?"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
              }}
              error={errors.title}
              maxLength={255}
            />

            <Textarea
              label="Content"
              rows={7}
              placeholder="Provide context, syllabus unit, or past paper questions so classmates can help effectively..."
              value={content}
              onChange={(e) => {
                setContent(e.target.value);
                if (errors.content) setErrors((prev) => ({ ...prev, content: undefined }));
              }}
              error={errors.content}
            />
          </CardContent>

          <CardFooter>
            <Link to="/forum">
              <Button variant="secondary" disabled={submitting}>
                Cancel
              </Button>
            </Link>
            <Button
              type="submit"
              loading={submitting}
              leftIcon={<Send className="h-4 w-4" />}
            >
              Post Discussion
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
