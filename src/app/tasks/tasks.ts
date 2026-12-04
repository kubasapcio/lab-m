import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { Task } from '../task';
import { Tasks as TasksService } from '../tasks';
import { forkJoin, Observable } from 'rxjs';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { DatePipe } from '@angular/common';
import { MatCardModule } from '@angular/material/card';

@Component({
  selector: 'app-tasks',
  imports: [
    FormsModule,
    MatButtonModule,
    MatCheckboxModule,
    MatFormFieldModule,
    MatInputModule,
    MatDatepickerModule,
    MatNativeDateModule,
    DatePipe,
    MatCardModule
  ],
  templateUrl: './tasks.html',
  styleUrl: './tasks.css',
})
export class Tasks implements OnInit {
  tasks: Task[] = [];
  newTask: Task = {};

  constructor(private tasksService: TasksService) {}

  ngOnInit(): void {
    this.tasksService.index(false).subscribe((tasks) => {
      this.tasks = tasks;
    });
  }

  addTask(): void {
    if (!this.newTask.title) {
      return;
    }

    this.newTask.completed = false;
    this.newTask.archived = false;

    this.tasksService.post(this.newTask).subscribe((createdTask) => {
      this.tasks.push(createdTask);
      this.newTask = {};
    });
  }

  handleChange(task: Task): void {
    this.tasksService.put(task).subscribe({
      error: (err: any) => {
        alert(err);
        this.ngOnInit();
      }
    });
  }

  archiveCompleted(): void {
    const observables: Observable<any>[] = [];
    for (const task of this.tasks) {
      if (!task.completed) {
        continue;
      }

      task.archived = true;
      observables.push(this.tasksService.put(task));
    }

    if (observables.length > 0) {
      forkJoin(observables).subscribe(() => {
        this.ngOnInit();
      });
    }
  }

  canAddTask(): boolean {
    return Boolean(this.newTask.title?.trim().length);
  }

  canArchiveCompleted(): boolean {
    return this.tasks.some((task) => task.completed);
  }
}