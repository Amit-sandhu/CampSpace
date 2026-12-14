# Part 6 – Quick execution guide

Use the connected MySQL Workbench editor and make sure `campspace_db` is selected.

## 1. Stored programs
Open `12_procedures_functions_cursors.sql`, copy all, paste into the connected editor, select all, and execute.

Expected demonstrations:
- `sp_get_student_tasks(1)` lists active tasks for student 1.
- `fn_task_focus_minutes(task_id)` calculates total focus minutes for a task.
- `sp_count_student_tasks_cursor(1, @active_task_count)` counts active tasks using a cursor. The next SELECT displays the output parameter.

## 2. Triggers
Open `13_task_activity_triggers.sql` and execute the entire script. It creates two triggers and shows the triggers registered on `focus_tasks`.

## 3. Transactions
Open `14_transaction_acid_demo.sql` and execute the entire script. It shows a title change that is rolled back, then a committed title change followed by a committed restoration of the original title. The last query displays the resulting activity history.

## Important Workbench note
For files that contain `DELIMITER`, execute the full script rather than only a few selected lines. Do not execute the scripts in a disconnected tab.
