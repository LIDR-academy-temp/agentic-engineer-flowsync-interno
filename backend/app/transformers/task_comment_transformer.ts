import type TaskComment from '#models/task_comment'
import { BaseTransformer } from '@adonisjs/core/transformers'
import TaskAssigneeTransformer from '#transformers/task_assignee_transformer'

export default class TaskCommentTransformer extends BaseTransformer<TaskComment> {
  toObject() {
    return {
      ...this.pick(this.resource, ['id', 'body', 'createdAt']),
      // Del autor se enseña lo mismo que del responsable: nombre e iniciales,
      // sin el email.
      author: TaskAssigneeTransformer.transform(this.whenLoaded(this.resource.author)),
    }
  }
}
