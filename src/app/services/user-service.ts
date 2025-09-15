import { User } from './../models/user';
import { ResponseStatus } from './../models/response-status';
import { HttpClient } from '@angular/common/http';
import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Observable, of, BehaviorSubject } from 'rxjs';
import { map, catchError, switchMap, tap } from 'rxjs/operators';
import { response } from 'express';
@Injectable({
  providedIn: 'root',
})
export class UserService {
  constructor(
    private http: HttpClient,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  private user = new BehaviorSubject<User>({
    userId: '',
    fullName: '',
    email: '',
    phone: '',
    code: 0,
    gender: '',
  });

  private userUrl = 'http://localhost:3000/users';
  private baseUrl = 'http://localhost:3000';

  registerUser(user: User): Observable<ResponseStatus> {
    return this.http
      .post<ResponseStatus>(
        'http://localhost:8082/api/auth/register-user',
        user
      )
      .pipe(
        tap((response) => console.log('Raw response from backend:', response)),
        map((response) => ({
          status: response.status,
          message: response.message,
        })),
        catchError((response) =>
          of({
            status: response.status,
            message: response.error.message,
          })
        )
      );
  }

  // getUserById(userId: string): Observable<User> {
  //   console.log('Fetching user by ID:', userId);

  //   return this.http.get<User[]>(this.userUrl).pipe(
  //     map((users) => {
  //       const user = users.find((u) => u.userId === userId);
  //       if (user) {
  //         return user;
  //       } else {
  //         console.error('User not found with ID:', userId);
  //         throw new Error('User not found');
  //       }
  //     })
  //   );
  // }

  getUserById(userId: string): Observable<User> {
    console.log('Fetching user by ID:', userId);

    return this.http
      .get<User>(`http://localhost:8085/api/users/${userId}`)
      .pipe(
        map((response) => {
          if (response) {
            return response;
          } else {
            throw new Error('User data missing in response');
          }
        }),
        tap((user) => console.log('User fetched successfully:', user)),
        catchError((error) => {
          console.error('Error fetching user with ID:', userId, error);
          return of({
            userId: '',
            fullName: '',
            email: '',
            phone: '',
            code: 0,
            gender: '',
          });
        })
      );
  }

  getUser(): Observable<User> {
    if (isPlatformBrowser(this.platformId) && !this.user.value.userId) {
      const userData = localStorage.getItem('user');
      if (userData) {
        const parsedUser = JSON.parse(userData);
        this.user.next(parsedUser);
      }
    }
    return this.user.asObservable();
  }

  // generateCode(): string {
  //   return Math.floor(1000 + Math.random() * 9000).toString();
  // }

  setUser(user: User): void {
    localStorage.setItem('user', JSON.stringify(user));
    this.user.next(user);
  }

  getUserCode(): Observable<number> {
    return this.user.pipe(map((user) => user.code || 0));
  }

  // generateUniqueId(): string {
  //   return 'user-' + Math.random().toString(36).substr(2, 9);
  // }

  getUserId(): string {
    return this.user.value.userId || '';
  }

  rateDriver(
    driverId: string,
    rideId: string,
    rating: number,
    feedback: string
  ): Observable<ResponseStatus> {
    const ratingEntry = {
      driverId,
      rideId,
      rating,
      feedback,
    };

    return this.http
      .post<ResponseStatus>(`${this.baseUrl}/ratings`, ratingEntry)
      .pipe(
        map((response) => ({
          status: 'success',
          message: 'Rating submitted successfully.',
        })),
        catchError(() =>
          of({
            status: 'error',
            message: 'Failed to submit rating. Please try again later.',
          })
        )
      );
  }

  ///need change once start backend this to be in user service.ts

  validateCode(code: string, userId: string): Observable<ResponseStatus> {
    const userData = this.http.get<User[]>(this.userUrl);
    const userCode = userData.pipe(
      map((users) => {
        const user = users.find((u) => u.userId === userId);
        if (user) {
          return { status: 'success', message: 'Code verified successfully.' };
        } else {
          return { status: 'error', message: 'Invalid Code.' };
        }
      })
    );
    return userCode;
  }

  // getUserByAppId(userId: string): Observable<User> {
  //   console.log('Fetching user by app ID:', userId);
  //   return this.http.get<User[]>(`${this.userUrl}?userId=${userId}`).pipe(
  //     map((users) => {
  //       if (users.length > 0) {
  //         return users[0];
  //       } else {
  //         console.error('User not found with app ID:', userId);
  //         throw new Error('User not found');
  //       }
  //     })
  //   );
  // }

  updateUserDetails(userId: string, user: User): Observable<ResponseStatus> {
    console.log('Updating user details:', user, userId);

    // return this.getUserByAppId(userId).pipe(
    //   switchMap((existingUser) => {
    //     if (!existingUser || !existingUser.id) {
    //       return of({
    //         status: 'error',
    //         message: 'User not found.',
    //       });
    //     }

    //     return this.http
    //       .patch<ResponseStatus>(`${this.userUrl}/${existingUser.id}`, user)
    //       .pipe(
    //         tap(() => {
    //           // Update the local user object with the new details
    //           this.setUser({
    //             ...existingUser,
    //             ...user,
    //           });
    //         }),
    //         map(() => {
    //           return {
    //             status: 'success',
    //             message: 'User details updated successfully.',
    //           };
    //         }),
    //         catchError(() =>
    //           of({
    //             status: 'error',
    //             message: 'Failed to update user details.',
    //           })
    //         )
    //       );
    //   }),
    //   catchError(() =>
    //     of({
    //       status: 'error',
    //       message: 'Failed to fetch user for update.',
    //     })
    //   )
    // );

    return of({
      status: 'success',
      message: 'User details updated successfully.',
    });
  }

  deleteUser(userId: string): Observable<ResponseStatus> {
    console.log('Deleting user:', userId);

    // return this.getUserByAppId(userId).pipe(
    //   switchMap((existingUser) => {
    //     if (!existingUser || !existingUser.id) {
    //       return of({
    //         status: 'error',
    //         message: 'User not found.',
    //       });
    //     }

    //     // We use existingUser.id here because that's the ID the backend uses.
    //     return this.http.delete(`${this.userUrl}/${existingUser.id}`).pipe(
    //       map(() => ({
    //         status: 'success',
    //         message: 'User deleted successfully.',
    //       })),
    //       catchError(() =>
    //         of({
    //           status: 'error',
    //           message: 'Failed to delete user.',
    //         })
    //       )
    //     );
    //   }),
    //   catchError(() =>
    //     of({
    //       status: 'error',
    //       message: 'Failed to fetch user for deletion.',
    //     })
    //   )
    // );
    return of({
      status: 'success',
      message: 'User deleted successfully.',
    });
  }
}
