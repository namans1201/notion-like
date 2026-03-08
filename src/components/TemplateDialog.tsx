import { useState, useCallback } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { FileText, BookOpen, CheckSquare, Briefcase, Lightbulb, Calendar } from "lucide-react";

interface Template {
  title: string;
  icon: React.ReactNode;
  description: string;
  content: string;
}

const TEMPLATES: Template[] = [
  {
    title: "Meeting Notes",
    icon: <BookOpen className="w-5 h-5" />,
    description: "Structure your meeting with agenda, attendees, and action items",
    content: `<h2>Meeting Notes</h2><p><strong>Date:</strong> ${new Date().toLocaleDateString()}</p><p><strong>Attendees:</strong></p><ul><li><p>Name 1</p></li><li><p>Name 2</p></li></ul><h3>Agenda</h3><ol><li><p>Topic 1</p></li><li><p>Topic 2</p></li><li><p>Topic 3</p></li></ol><h3>Discussion</h3><p>Key points discussed...</p><h3>Action Items</h3><ul data-type="taskList"><li data-type="taskItem" data-checked="false"><label><input type="checkbox"><span></span></label><div><p>Action item 1 — @owner</p></div></li><li data-type="taskItem" data-checked="false"><label><input type="checkbox"><span></span></label><div><p>Action item 2 — @owner</p></div></li></ul><h3>Next Steps</h3><p>Follow up on...</p>`,
  },
  {
    title: "Daily Journal",
    icon: <Calendar className="w-5 h-5" />,
    description: "Reflect on your day with gratitude and goals",
    content: `<h2>📓 Daily Journal — ${new Date().toLocaleDateString()}</h2><h3>🙏 Gratitude</h3><ol><li><p>I'm grateful for...</p></li><li><p></p></li><li><p></p></li></ol><h3>🎯 Today's Focus</h3><p>The one thing I must accomplish today:</p><blockquote><p>Your main focus here...</p></blockquote><h3>📋 To-Do</h3><ul data-type="taskList"><li data-type="taskItem" data-checked="false"><label><input type="checkbox"><span></span></label><div><p>Task 1</p></div></li><li data-type="taskItem" data-checked="false"><label><input type="checkbox"><span></span></label><div><p>Task 2</p></div></li><li data-type="taskItem" data-checked="false"><label><input type="checkbox"><span></span></label><div><p>Task 3</p></div></li></ul><h3>💭 Reflections</h3><p>How did the day go?</p>`,
  },
  {
    title: "Project Brief",
    icon: <Briefcase className="w-5 h-5" />,
    description: "Outline a project with goals, timeline, and resources",
    content: `<h2>Project Brief</h2><h3>Overview</h3><p>Brief description of the project...</p><h3>Goals & Objectives</h3><ul><li><p>Goal 1</p></li><li><p>Goal 2</p></li><li><p>Goal 3</p></li></ul><h3>Scope</h3><p><strong>In scope:</strong></p><ul><li><p>Feature A</p></li><li><p>Feature B</p></li></ul><p><strong>Out of scope:</strong></p><ul><li><p>Not included...</p></li></ul><h3>Timeline</h3><p><strong>Start:</strong> TBD</p><p><strong>End:</strong> TBD</p><h3>Resources</h3><p>Team members, tools, budget...</p><h3>Risks</h3><ul><li><p>Risk 1 — Mitigation plan</p></li></ul>`,
  },
  {
    title: "To-Do List",
    icon: <CheckSquare className="w-5 h-5" />,
    description: "Simple task list with priorities",
    content: `<h2>✅ To-Do List</h2><h3>🔴 High Priority</h3><ul data-type="taskList"><li data-type="taskItem" data-checked="false"><label><input type="checkbox"><span></span></label><div><p>Important task 1</p></div></li><li data-type="taskItem" data-checked="false"><label><input type="checkbox"><span></span></label><div><p>Important task 2</p></div></li></ul><h3>🟡 Medium Priority</h3><ul data-type="taskList"><li data-type="taskItem" data-checked="false"><label><input type="checkbox"><span></span></label><div><p>Medium task 1</p></div></li></ul><h3>🟢 Low Priority</h3><ul data-type="taskList"><li data-type="taskItem" data-checked="false"><label><input type="checkbox"><span></span></label><div><p>Nice to have 1</p></div></li></ul>`,
  },
  {
    title: "Brainstorm",
    icon: <Lightbulb className="w-5 h-5" />,
    description: "Capture ideas freely with categories",
    content: `<h2>💡 Brainstorm Session</h2><p><strong>Topic:</strong> Your topic here</p><hr><h3>Ideas</h3><ul><li><p>Idea 1</p></li><li><p>Idea 2</p></li><li><p>Idea 3</p></li></ul><h3>Pros & Cons</h3><p><strong>Pros:</strong></p><ul><li><p>Pro 1</p></li></ul><p><strong>Cons:</strong></p><ul><li><p>Con 1</p></li></ul><h3>Next Steps</h3><p>Which ideas to pursue...</p>`,
  },
  {
    title: "Blank Note",
    icon: <FileText className="w-5 h-5" />,
    description: "Start from scratch",
    content: "",
  },
];

interface TemplateDialogProps {
  onSelect: (title: string, content: string) => void;
}

export default function TemplateDialog({ onSelect }: TemplateDialogProps) {
  const [open, setOpen] = useState(false);

  const handleSelect = useCallback(
    (template: Template) => {
      onSelect(template.title === "Blank Note" ? "Untitled" : template.title, template.content);
      setOpen(false);
    },
    [onSelect]
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button
          className="w-full flex items-center gap-2 px-3 py-2 rounded-lg border border-dashed border-border text-sm text-muted-foreground hover:text-foreground hover:border-foreground/30 transition-colors"
        >
          <FileText className="w-4 h-4" />
          New from template
        </button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-serif">Choose a Template</DialogTitle>
        </DialogHeader>
        <div className="grid gap-2 mt-2">
          {TEMPLATES.map((template) => (
            <button
              key={template.title}
              onClick={() => handleSelect(template)}
              className="flex items-start gap-3 p-3 rounded-lg border border-border hover:bg-muted transition-colors text-left"
            >
              <span className="text-muted-foreground mt-0.5">{template.icon}</span>
              <div>
                <div className="font-medium text-sm">{template.title}</div>
                <div className="text-xs text-muted-foreground">{template.description}</div>
              </div>
            </button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
