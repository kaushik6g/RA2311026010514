# Stage 1.1 - Notification system Design.

# Problem Statement

A three-section web feed of constant flow of notifications called Placements, Events and Results are provided to the campuses notification system. The many updates were appalling users who had to uninstall some of the updates which they found interesting. The reasoning is to have a Priority Inbox that will see the initially loaded when it is opened hopefully by default the top-N unread notifications.

# Priority Scoring Model

Any of the notifications will be allocated to an aggregate score which relies on two factors:

# Type Weight
All kinds of notifications are not equally significant. A placement drive refers to the type of drive that impacts directly on the career of the student, a result notification that influences his/her academic position and an informational event. The weights are:

Type         Weight 
Placement    3      
Result       2   
Event        1      

# Recency Score
Among such notifications, subsequent notifications are more actionable. All the notifications fetched are normalised to [0,1] so that they are scale-invariant:
recencyScore = (timestamp - minTimestamp) / (maxTimestamp - minTimestamp)

# Final Score Formula

score = 0.6 × (typeWeight / 3) + 0.4 × recencyScore

The 60/40 split emphasizes that importance of type is dominant but, the notion of recency is a strong-point on ties.

# Implementation

Our batch script (notificationappbe/index.js) is:

Fetch all the notifications (paginated) of an evaluation API.
Rated notifications = rate each notification with aforementioned formula.

# How it works

Min-heap: Having a size N (score keyed) notifications heap.
The root of the heap is always the notification of the top-N which has the least score of the current heap.
The new notification should be sent by webdevelopment:
  1. Compute its score
  2. When the elements in the heap, N are less than the number of elements in the heap then push it.
  3. When it has a > heap root score then pop root, and push new notification.
  4. does not fit in the top-N, otherwise, drop (it does not fit in the top-N)

# Complexity

Operation                  Time     
Process new notification   O(log N) 
Read top-N                 O(N)     
Space                      O(N)     

It is Perfect - stack-size unlimited (regardless of the size of notifications sent).
