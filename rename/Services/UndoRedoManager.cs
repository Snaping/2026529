using BatchRename.Models;

namespace BatchRename.Services;

public class UndoRedoManager
{
    private readonly Stack<RenameHistory> _undoStack = new();
    private readonly Stack<RenameHistory> _redoStack = new();

    public bool CanUndo => _undoStack.Count > 0;
    public bool CanRedo => _redoStack.Count > 0;

    public void AddHistory(RenameHistory history)
    {
        _undoStack.Push(history);
        _redoStack.Clear();
    }

    public RenameHistory? Undo()
    {
        if (!CanUndo) return null;

        var history = _undoStack.Pop();
        _redoStack.Push(history);

        foreach (var item in history.Items)
        {
            try
            {
                if (File.Exists(item.NewPath))
                {
                    File.Move(item.NewPath, item.OriginalPath);
                }
            }
            catch
            {
            }
        }

        return history;
    }

    public RenameHistory? Redo()
    {
        if (!CanRedo) return null;

        var history = _redoStack.Pop();
        _undoStack.Push(history);

        foreach (var item in history.Items)
        {
            try
            {
                if (File.Exists(item.OriginalPath))
                {
                    File.Move(item.OriginalPath, item.NewPath);
                }
            }
            catch
            {
            }
        }

        return history;
    }

    public void Clear()
    {
        _undoStack.Clear();
        _redoStack.Clear();
    }
}
