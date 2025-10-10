import { response } from 'express';
import { User } from './../models/user';
import { ResponseStatus } from './../models/response-status';
import { HttpClient } from '@angular/common/http';
import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Observable, of, BehaviorSubject } from 'rxjs';
import { map, catchError, switchMap, tap } from 'rxjs/operators';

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

  private userUrl = 'http://localhost:8088/api/users';
  private registerUrl = 'http://localhost:8088/api/auth/register-user';

  // registerUser(user: User): Observable<ResponseStatus> {
  //   return this.http.post<ResponseStatus>(this.registerUrl, user).pipe(
  //     tap((response) => console.log('Raw response from backend:', response)),
  //     map((response) => ({
  //       status: response.status,
  //       message: response.message,
  //     })),
  //     catchError((response) =>
  //       of({
  //         status: response.status,
  //         message: response.error.message,
  //       })
  //     )
  //   );
  // }

  registerUser(user: User): Observable<ResponseStatus> {
    return this.http.post<any>(this.registerUrl, user).pipe(
      tap((response) => console.log('Raw response from backend:', response)),
      map((response) => ({
        status: response?.status ?? 'success',
        message: response?.message ?? 'User registered successfully.',
      })),
      catchError((error) =>
        of({
          status: 'error',
          message: error?.error?.message ?? 'User registration failed.',
        })
      )
    );
  }

  getUserById(userId: string): Observable<User> {
    console.log('Fetching user by ID:', userId);

    return this.http.get<User>(`${this.userUrl}/${userId}`).pipe(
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

  setUser(user: User): void {
    localStorage.setItem('user', JSON.stringify(user));
    this.user.next(user);
  }

  getUserCode(): Observable<number> {
    return this.user.pipe(map((user) => user.code || 0));
  }

  getUserId(): string {
    return this.user.value.userId || '';
  }

  // rateDriver(
  //   driverId: string,
  //   rideId: string,
  //   score: number,
  //   comment: string
  // ): Observable<ResponseStatus> {
  //   const ratingEntry = {
  //     driverId,
  //     rideId,
  //     score,
  //     comment,
  //   };

  //   console.log('Submitting rating entry:', ratingEntry);

  //   return this.http
  //     .post<ResponseStatus>(`http://localhost:8088/api/ratings`, ratingEntry)
  //     .pipe(
  //       tap((response) => console.log('Rating response:', response)),
  //       map((response) => ({
  //         status: 'success',
  //         message: 'Rating submitted successfully.',
  //       })),
  //       catchError(() =>
  //         of({
  //           status: 'error',
  //           message: 'Failed to submit rating. Please try again later.',
  //         })
  //       )
  //     );
  // }

  rateDriver(
    userId: string,
    driverId: string,
    rideId: string,
    score: number,
    comment: string
  ): Observable<ResponseStatus> {
    const ratingEntry = { userId, driverId, rideId, score, comment };
    return this.http
      .post<any>(`http://localhost:8088/api/ratings`, ratingEntry)
      .pipe(
        map((response) => ({
          status: response?.status ?? 'success',
          message: response?.message ?? 'Rating submitted successfully.',
        })),
        catchError((error) =>
          of({
            status: 'error',
            message:
              error?.error?.message ??
              'Failed to submit rating. Please try again later.',
          })
        )
      );
  }

  // validateCode(code: string, userId: string): Observable<ResponseStatus> {
  //   return this.http
  //     .get<{ status: string; message: string }>(
  //       `${this.userUrl}/verify-otp/${userId}/${code}`
  //     )
  //     .pipe(
  //       map((response) => {
  //         if (response) {
  //           return {
  //             status: 'success',
  //             message: 'Code verified successfully.',
  //           };
  //         } else {
  //           return { status: 'error', message: 'Invalid Code.' };
  //         }
  //       }),
  //       catchError((error) => {
  //         console.error('Error verifying code:', error);
  //         return of({ status: 'error', message: 'Error verifying code.' });
  //       })
  //     );
  // }

  validateCode(code: string, userId: string): Observable<ResponseStatus> {
    return this.http
      .get<any>(`${this.userUrl}/verify-otp/${userId}/${code}`)
      .pipe(
        map((response) => ({
          status: response?.status ?? 'success',
          message: response?.message ?? 'Code verified successfully.',
        })),
        catchError((error) =>
          of({
            status: 'error',
            message: error?.error?.message ?? 'Error verifying code.',
          })
        )
      );
  }

  // updateUserDetails(userId: string, user: User): Observable<ResponseStatus> {
  //   console.log('Updating user details:', user, userId);

  //   return this.getUserById(userId).pipe(
  //     switchMap((existingUser) => {
  //       if (!existingUser || !existingUser.userId) {
  //         return of({
  //           status: 'error',
  //           message: 'User not found.',
  //         });
  //       }

  //       return this.http
  //         .put<ResponseStatus>(
  //           `${this.userUrl}/update/${existingUser.userId}`,
  //           user
  //         )
  //         .pipe(
  //           tap(() => {
  //             this.setUser({
  //               ...existingUser,
  //               ...user,
  //             });
  //           }),
  //           map(() => {
  //             return {
  //               status: 'success',
  //               message: 'User details updated successfully.',
  //             };
  //           }),
  //           catchError(() =>
  //             of({
  //               status: 'error',
  //               message: 'Failed to update user details.',
  //             })
  //           )
  //         );
  //     }),
  //     catchError(() =>
  //       of({
  //         status: 'error',
  //         message: 'Failed to fetch user for update.',
  //       })
  //     )
  //   );
  // }

  // deleteUser(userId: string): Observable<ResponseStatus> {
  //   console.log('Deleting user:', userId);

  //   return this.getUserById(userId).pipe(
  //     switchMap((existingUser) => {
  //       if (!existingUser || !existingUser.userId) {
  //         return of({
  //           status: 'error',
  //           message: 'User not found.',
  //         });
  //       }

  //       return this.http
  //         .delete(`${this.userUrl}/delete/${existingUser.email}`)
  //         .pipe(
  //           map(() => ({
  //             status: 'success',
  //             message: 'User deleted successfully.',
  //           })),
  //           catchError(() =>
  //             of({
  //               status: 'error',
  //               message: 'Failed to delete user.',
  //             })
  //           )
  //         );
  //     }),
  //     catchError(() =>
  //       of({
  //         status: 'error',
  //         message: 'Failed to fetch user for deletion.',
  //       })
  //     )
  //   );
  // }

  updateUserDetails(userId: string, user: User): Observable<ResponseStatus> {
    return this.getUserById(userId).pipe(
      switchMap((existingUser) => {
        if (!existingUser?.userId) {
          return of({ status: 'error', message: 'User not found.' });
        }
        return this.http
          .put<any>(`${this.userUrl}/update/${existingUser.userId}`, user)
          .pipe(
            tap(() => this.setUser({ ...existingUser, ...user })),
            map((response) => ({
              status: response?.status ?? 'success',
              message:
                response?.message ?? 'User details updated successfully.',
            })),
            catchError((error) =>
              of({
                status: 'error',
                message:
                  error?.error?.message ?? 'Failed to update user details.',
              })
            )
          );
      }),
      catchError((error) =>
        of({
          status: 'error',
          message: error?.error?.message ?? 'Failed to fetch user for update.',
        })
      )
    );
  }

  deleteUser(userId: string): Observable<ResponseStatus> {
    return this.getUserById(userId).pipe(
      switchMap((existingUser) => {
        if (!existingUser?.userId) {
          return of({ status: 'error', message: 'User not found.' });
        }
        return this.http
          .delete<any>(`${this.userUrl}/delete/${existingUser.email}`)
          .pipe(
            map((response) => ({
              status: response?.status ?? 'success',
              message: response?.message ?? 'User deleted successfully.',
            })),
            catchError((error) =>
              of({
                status: 'error',
                message: error?.error?.message ?? 'Failed to delete user.',
              })
            )
          );
      }),
      catchError((error) =>
        of({
          status: 'error',
          message:
            error?.error?.message ?? 'Failed to fetch user for deletion.',
        })
      )
    );
  }
}
